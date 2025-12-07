use loco_rs::prelude::*;
use serde::{Deserialize, Serialize};

pub use super::_entities::sub_tags::{self, ActiveModel, Entity, Model};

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
    pub async fn create_sub_tag(
        db: &DatabaseConnection,
        params: CreateParams,
    ) -> ModelResult<Self> {
        let sub_tag = sub_tags::ActiveModel {
            name: ActiveValue::Set(params.name),
            description: ActiveValue::Set(params.description),
            ..Default::default()
        };
        Ok(sub_tag.insert(db).await?)
    }

    pub async fn update_sub_tag(
        db: &DatabaseConnection,
        id: i32,
        params: UpdateParams,
    ) -> ModelResult<Self> {
        let sub_tag = sub_tags::Entity::find_by_id(id)
            .one(db)
            .await?
            .ok_or_else(|| ModelError::EntityNotFound)?;

        let mut active_sub_tag: sub_tags::ActiveModel = sub_tag.into();

        if let Some(name) = params.name {
            active_sub_tag.name = ActiveValue::Set(name);
        }
        if let Some(description) = params.description {
            active_sub_tag.description = ActiveValue::Set(Some(description));
        }

        Ok(active_sub_tag.update(db).await?)
    }
}
