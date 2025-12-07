use loco_rs::prelude::*;
use serde::{Deserialize, Serialize};

pub use super::_entities::main_tags::{self, ActiveModel, Entity, Model};

#[derive(Debug, Deserialize, Serialize)]
pub struct CreateParams {
    pub name: String,
    pub description: Option<String>,
}

#[derive(Debug, Deserialize, Serialize)]
pub struct UpdateParams {
    pub name: Option<String>,
    pub description: Option<String>,
}

impl Model {
    pub async fn create_main_tag(
        db: &DatabaseConnection,
        params: CreateParams,
    ) -> ModelResult<Self> {
        let main_tag = main_tags::ActiveModel {
            name: ActiveValue::Set(params.name),
            description: ActiveValue::Set(params.description),
            ..Default::default()
        };
        Ok(main_tag.insert(db).await?)
    }

    pub async fn update_main_tag(
        db: &DatabaseConnection,
        id: i32,
        params: UpdateParams,
    ) -> ModelResult<Self> {
        let main_tag = main_tags::Entity::find_by_id(id)
            .one(db)
            .await?
            .ok_or_else(|| ModelError::EntityNotFound)?;

        let mut active_main_tag: main_tags::ActiveModel = main_tag.into();

        if let Some(name) = params.name {
            active_main_tag.name = ActiveValue::Set(name);
        }
        if let Some(description) = params.description {
            active_main_tag.description = ActiveValue::Set(Some(description));
        }

        Ok(active_main_tag.update(db).await?)
    }
}
