use loco_rs::prelude::*;
use serde::{Deserialize, Serialize};

pub use super::_entities::storage_locations::{self, ActiveModel, Entity, Model};

#[derive(Debug, Deserialize, Serialize)]
pub struct CreateParams {
    pub name: String,
    pub description: Option<String>,
    pub main_tag_id: i32,
}

#[derive(Debug, Deserialize, Serialize)]
pub struct UpdateParams {
    pub name: Option<String>,
    pub description: Option<String>,
    pub main_tag_id: Option<i32>,
}

impl Model {
    pub async fn create_storage_location(
        db: &DatabaseConnection,
        params: CreateParams,
    ) -> ModelResult<Self> {
        let storage_location = storage_locations::ActiveModel {
            name: ActiveValue::Set(params.name),
            description: ActiveValue::Set(params.description),
            main_tag_id: ActiveValue::Set(params.main_tag_id),
            ..Default::default()
        };
        Ok(storage_location.insert(db).await?)
    }

    pub async fn update_storage_location(
        db: &DatabaseConnection,
        id: i32,
        params: UpdateParams,
    ) -> ModelResult<Self> {
        let storage_location = storage_locations::Entity::find_by_id(id)
            .one(db)
            .await?
            .ok_or_else(|| ModelError::EntityNotFound)?;

        let mut active_storage_location: storage_locations::ActiveModel = storage_location.into();

        if let Some(name) = params.name {
            active_storage_location.name = ActiveValue::Set(name);
        }
        if let Some(description) = params.description {
            active_storage_location.description = ActiveValue::Set(Some(description));
        }
        if let Some(main_tag_id) = params.main_tag_id {
            active_storage_location.main_tag_id = ActiveValue::Set(main_tag_id);
        }

        Ok(active_storage_location.update(db).await?)
    }
}
