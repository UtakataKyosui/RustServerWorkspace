use axum::routing::{delete as route_delete, get as route_get, post as route_post, put as route_put};
use loco_rs::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::main_tags::{self, CreateParams, UpdateParams};

#[derive(Debug, Deserialize, Serialize)]
pub struct MainTagResponse {
    pub id: i32,
    pub name: String,
    pub description: Option<String>,
}

impl From<main_tags::Model> for MainTagResponse {
    fn from(model: main_tags::Model) -> Self {
        Self {
            id: model.id,
            name: model.name,
            description: model.description,
        }
    }
}

#[debug_handler]
pub async fn list(State(ctx): State<AppContext>) -> Result<Response> {
    let main_tags = main_tags::Entity::find().all(&ctx.db).await?;
    let responses: Vec<MainTagResponse> = main_tags.into_iter().map(Into::into).collect();
    format::json(responses)
}

#[debug_handler]
pub async fn get(State(ctx): State<AppContext>, Path(id): Path<i32>) -> Result<Response> {
    let main_tag = main_tags::Entity::find_by_id(id)
        .one(&ctx.db)
        .await?
        .ok_or_else(|| Error::NotFound)?;
    let response: MainTagResponse = main_tag.into();
    format::json(response)
}

#[debug_handler]
pub async fn create(
    State(ctx): State<AppContext>,
    Json(params): Json<CreateParams>,
) -> Result<Response> {
    let main_tag = main_tags::Model::create_main_tag(&ctx.db, params).await?;
    let response: MainTagResponse = main_tag.into();
    format::json(response)
}

#[debug_handler]
pub async fn update(
    State(ctx): State<AppContext>,
    Path(id): Path<i32>,
    Json(params): Json<UpdateParams>,
) -> Result<Response> {
    let main_tag = main_tags::Model::update_main_tag(&ctx.db, id, params).await?;
    let response: MainTagResponse = main_tag.into();
    format::json(response)
}

#[debug_handler]
pub async fn delete(State(ctx): State<AppContext>, Path(id): Path<i32>) -> Result<Response> {
    let main_tag = main_tags::Entity::find_by_id(id)
        .one(&ctx.db)
        .await?
        .ok_or_else(|| Error::NotFound)?;
    main_tag.delete(&ctx.db).await?;
    format::empty()
}

pub fn routes() -> Routes {
    Routes::new()
        .prefix("api/main_tags")
        .add("/", route_get(list).post(create))
        .add("/{id}", route_get(get).put(update).delete(delete))
}
