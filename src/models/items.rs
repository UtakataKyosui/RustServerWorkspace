use loco_rs::prelude::*;
use serde::{Deserialize, Serialize};

pub use super::_entities::items::{self, ActiveModel, Entity, Model};
use super::_entities::{main_tags, storage_locations};

#[derive(Debug, Deserialize, Serialize)]
pub struct CreateParams {
    pub name: String,
    pub description: Option<String>,
    pub main_tag_id: i32,
    pub storage_location_id: Option<i32>,
    pub sub_tag_ids: Option<Vec<i32>>,
}

#[derive(Debug, Deserialize, Serialize)]
pub struct UpdateParams {
    pub name: Option<String>,
    pub description: Option<String>,
    pub main_tag_id: Option<i32>,
    pub storage_location_id: Option<Option<i32>>,
    pub sub_tag_ids: Option<Vec<i32>>,
}

impl Model {
    pub async fn create_item(db: &DatabaseConnection, params: CreateParams) -> ModelResult<Self> {
        // Validate that main_tag_id exists
        main_tags::Entity::find_by_id(params.main_tag_id)
            .one(db)
            .await?
            .ok_or_else(|| ModelError::EntityNotFound)?;

        // If storage_location_id is provided, validate it and check main_tag_id match
        if let Some(storage_location_id) = params.storage_location_id {
            let storage_location = storage_locations::Entity::find_by_id(storage_location_id)
                .one(db)
                .await?
                .ok_or_else(|| ModelError::EntityNotFound)?;

            if storage_location.main_tag_id != params.main_tag_id {
                return Err(ModelError::Any(
                    "Item's main_tag_id must match storage location's main_tag_id".into(),
                ));
            }
        }

        let item = items::ActiveModel {
            name: ActiveValue::Set(params.name),
            description: ActiveValue::Set(params.description),
            main_tag_id: ActiveValue::Set(params.main_tag_id),
            storage_location_id: ActiveValue::Set(params.storage_location_id),
            ..Default::default()
        };
        let created_item = item.insert(db).await?;

        // Add sub tags if provided
        if let Some(sub_tag_ids) = params.sub_tag_ids {
            Self::update_item_sub_tags(db, created_item.id, sub_tag_ids).await?;
        }

        Ok(created_item)
    }

    pub async fn update_item(
        db: &DatabaseConnection,
        id: i32,
        params: UpdateParams,
    ) -> ModelResult<Self> {
        let item = items::Entity::find_by_id(id)
            .one(db)
            .await?
            .ok_or_else(|| ModelError::EntityNotFound)?;

        let mut active_item: items::ActiveModel = item.into();
        let current_main_tag_id = active_item.main_tag_id.clone().unwrap();

        if let Some(name) = params.name {
            active_item.name = ActiveValue::Set(name);
        }
        if let Some(description) = params.description {
            active_item.description = ActiveValue::Set(Some(description));
        }
        if let Some(main_tag_id) = params.main_tag_id {
            main_tags::Entity::find_by_id(main_tag_id)
                .one(db)
                .await?
                .ok_or_else(|| ModelError::EntityNotFound)?;
            active_item.main_tag_id = ActiveValue::Set(main_tag_id);
        }
        if let Some(storage_location_id_opt) = params.storage_location_id {
            if let Some(storage_location_id) = storage_location_id_opt {
                let storage_location = storage_locations::Entity::find_by_id(storage_location_id)
                    .one(db)
                    .await?
                    .ok_or_else(|| ModelError::EntityNotFound)?;

                let final_main_tag_id = if params.main_tag_id.is_some() {
                    params.main_tag_id.unwrap()
                } else {
                    current_main_tag_id
                };

                if storage_location.main_tag_id != final_main_tag_id {
                    return Err(ModelError::Any(
                        "Item's main_tag_id must match storage location's main_tag_id".into(),
                    ));
                }
            }
            active_item.storage_location_id = ActiveValue::Set(storage_location_id_opt);
        }

        let updated_item = active_item.update(db).await?;

        // Update sub tags if provided
        if let Some(sub_tag_ids) = params.sub_tag_ids {
            Self::update_item_sub_tags(db, updated_item.id, sub_tag_ids).await?;
        }

        Ok(updated_item)
    }

    async fn update_item_sub_tags(
        db: &DatabaseConnection,
        item_id: i32,
        sub_tag_ids: Vec<i32>,
    ) -> ModelResult<()> {
        use super::_entities::item_sub_tags;

        // Delete existing sub tags
        item_sub_tags::Entity::delete_many()
            .filter(item_sub_tags::Column::ItemId.eq(item_id))
            .exec(db)
            .await?;

        // Insert new sub tags
        for sub_tag_id in sub_tag_ids {
            let item_sub_tag = item_sub_tags::ActiveModel {
                item_id: ActiveValue::Set(item_id),
                sub_tag_id: ActiveValue::Set(sub_tag_id),
                ..Default::default()
            };
            item_sub_tag.insert(db).await?;
        }

        Ok(())
    }
}
