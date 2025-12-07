use axum::routing::{delete as route_delete, get as route_get, post as route_post, put as route_put};
use loco_rs::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::storage_locations::{self, CreateParams, UpdateParams};

#[derive(Debug, Deserialize, Serialize)]
pub struct StorageLocationResponse {
    pub id: i32,
    pub name: String,
    pub description: Option<String>,
    pub main_tag_id: i32,
}

impl From<storage_locations::Model> for StorageLocationResponse {
    fn from(model: storage_locations::Model) -> Self {
        Self {
            id: model.id,
            name: model.name,
            description: model.description,
            main_tag_id: model.main_tag_id,
        }
    }
}

#[debug_handler]
pub async fn list(State(ctx): State<AppContext>) -> Result<Response> {
    let storage_locations = storage_locations::Entity::find().all(&ctx.db).await?;
    let responses: Vec<StorageLocationResponse> =
        storage_locations.into_iter().map(Into::into).collect();
    format::json(responses)
}

#[debug_handler]
pub async fn get(State(ctx): State<AppContext>, Path(id): Path<i32>) -> Result<Response> {
    let storage_location = storage_locations::Entity::find_by_id(id)
        .one(&ctx.db)
        .await?
        .ok_or_else(|| Error::NotFound)?;
    let response: StorageLocationResponse = storage_location.into();
    format::json(response)
}

#[debug_handler]
pub async fn create(
    State(ctx): State<AppContext>,
    Json(params): Json<CreateParams>,
) -> Result<Response> {
    let storage_location =
        storage_locations::Model::create_storage_location(&ctx.db, params).await?;
    let response: StorageLocationResponse = storage_location.into();
    format::json(response)
}

#[debug_handler]
pub async fn update(
    State(ctx): State<AppContext>,
    Path(id): Path<i32>,
    Json(params): Json<UpdateParams>,
) -> Result<Response> {
    let storage_location =
        storage_locations::Model::update_storage_location(&ctx.db, id, params).await?;
    let response: StorageLocationResponse = storage_location.into();
    format::json(response)
}

#[debug_handler]
pub async fn delete(State(ctx): State<AppContext>, Path(id): Path<i32>) -> Result<Response> {
    let storage_location = storage_locations::Entity::find_by_id(id)
        .one(&ctx.db)
        .await?
        .ok_or_else(|| Error::NotFound)?;
    storage_location.delete(&ctx.db).await?;
    format::empty()
}

pub fn routes() -> Routes {
    Routes::new()
        .prefix("api/storage_locations")
        .add("/", route_get(list).post(create))
        .add("/{id}", route_get(get).put(update).delete(delete))
}
