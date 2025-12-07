use axum::routing::{delete as route_delete, get as route_get, post as route_post, put as route_put};
use loco_rs::prelude::*;
use sea_orm::{ColumnTrait, QueryFilter};
use serde::{Deserialize, Serialize};

use crate::models::{
    _entities::{item_sub_tags, items, sub_tags},
    items::{CreateParams, UpdateParams},
};

#[derive(Debug, Deserialize, Serialize)]
pub struct ItemResponse {
    pub id: i32,
    pub name: String,
    pub description: Option<String>,
    pub main_tag_id: i32,
    pub storage_location_id: Option<i32>,
    pub sub_tags: Vec<SubTagInfo>,
}

#[derive(Debug, Deserialize, Serialize)]
pub struct SubTagInfo {
    pub id: i32,
    pub name: String,
}

impl From<sub_tags::Model> for SubTagInfo {
    fn from(model: sub_tags::Model) -> Self {
        Self {
            id: model.id,
            name: model.name,
        }
    }
}

#[debug_handler]
pub async fn list(State(ctx): State<AppContext>) -> Result<Response> {
    let items_list = items::Entity::find().all(&ctx.db).await?;
    let mut responses = Vec::new();

    for item in items_list {
        let sub_tags = get_item_sub_tags(&ctx.db, item.id).await?;
        responses.push(ItemResponse {
            id: item.id,
            name: item.name,
            description: item.description,
            main_tag_id: item.main_tag_id,
            storage_location_id: item.storage_location_id,
            sub_tags,
        });
    }

    format::json(responses)
}

#[debug_handler]
pub async fn get(State(ctx): State<AppContext>, Path(id): Path<i32>) -> Result<Response> {
    let item = items::Entity::find_by_id(id)
        .one(&ctx.db)
        .await?
        .ok_or_else(|| Error::NotFound)?;

    let sub_tags = get_item_sub_tags(&ctx.db, item.id).await?;

    let response = ItemResponse {
        id: item.id,
        name: item.name,
        description: item.description,
        main_tag_id: item.main_tag_id,
        storage_location_id: item.storage_location_id,
        sub_tags,
    };

    format::json(response)
}

#[debug_handler]
pub async fn create(
    State(ctx): State<AppContext>,
    Json(params): Json<CreateParams>,
) -> Result<Response> {
    let item = items::Model::create_item(&ctx.db, params).await?;
    let sub_tags = get_item_sub_tags(&ctx.db, item.id).await?;

    let response = ItemResponse {
        id: item.id,
        name: item.name,
        description: item.description,
        main_tag_id: item.main_tag_id,
        storage_location_id: item.storage_location_id,
        sub_tags,
    };

    format::json(response)
}

#[debug_handler]
pub async fn update(
    State(ctx): State<AppContext>,
    Path(id): Path<i32>,
    Json(params): Json<UpdateParams>,
) -> Result<Response> {
    let item = items::Model::update_item(&ctx.db, id, params).await?;
    let sub_tags = get_item_sub_tags(&ctx.db, item.id).await?;

    let response = ItemResponse {
        id: item.id,
        name: item.name,
        description: item.description,
        main_tag_id: item.main_tag_id,
        storage_location_id: item.storage_location_id,
        sub_tags,
    };

    format::json(response)
}

#[debug_handler]
pub async fn delete(State(ctx): State<AppContext>, Path(id): Path<i32>) -> Result<Response> {
    let item = items::Entity::find_by_id(id)
        .one(&ctx.db)
        .await?
        .ok_or_else(|| Error::NotFound)?;

    // Delete associated item_sub_tags
    item_sub_tags::Entity::delete_many()
        .filter(item_sub_tags::Column::ItemId.eq(id))
        .exec(&ctx.db)
        .await?;

    // Delete item
    item.delete(&ctx.db).await?;
    format::empty()
}

async fn get_item_sub_tags(db: &DatabaseConnection, item_id: i32) -> Result<Vec<SubTagInfo>> {
    let item_sub_tags_list = item_sub_tags::Entity::find()
        .filter(item_sub_tags::Column::ItemId.eq(item_id))
        .all(db)
        .await?;

    let mut sub_tags_info = Vec::new();
    for item_sub_tag in item_sub_tags_list {
        if let Some(sub_tag) = sub_tags::Entity::find_by_id(item_sub_tag.sub_tag_id)
            .one(db)
            .await?
        {
            sub_tags_info.push(sub_tag.into());
        }
    }

    Ok(sub_tags_info)
}

pub fn routes() -> Routes {
    Routes::new()
        .prefix("api/items")
        .add("/", route_get(list).post(create))
        .add("/{id}", route_get(get).put(update).delete(delete))
}
