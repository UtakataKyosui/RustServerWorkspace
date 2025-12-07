use axum::routing::{delete as route_delete, get as route_get, post as route_post, put as route_put};
use loco_rs::prelude::*;
use serde::{Deserialize, Serialize};

use crate::models::sub_tags::{self, CreateParams, UpdateParams};

#[derive(Debug, Deserialize, Serialize)]
pub struct SubTagResponse {
    pub id: i32,
    pub name: String,
    pub description: Option<String>,
}

impl From<sub_tags::Model> for SubTagResponse {
    fn from(model: sub_tags::Model) -> Self {
        Self {
            id: model.id,
            name: model.name,
            description: model.description,
        }
    }
}

#[debug_handler]
pub async fn list(State(ctx): State<AppContext>) -> Result<Response> {
    let sub_tags = sub_tags::Entity::find().all(&ctx.db).await?;
    let responses: Vec<SubTagResponse> = sub_tags.into_iter().map(Into::into).collect();
    format::json(responses)
}

#[debug_handler]
pub async fn get(State(ctx): State<AppContext>, Path(id): Path<i32>) -> Result<Response> {
    let sub_tag = sub_tags::Entity::find_by_id(id)
        .one(&ctx.db)
        .await?
        .ok_or_else(|| Error::NotFound)?;
    let response: SubTagResponse = sub_tag.into();
    format::json(response)
}

#[debug_handler]
pub async fn create(
    State(ctx): State<AppContext>,
    Json(params): Json<CreateParams>,
) -> Result<Response> {
    let sub_tag = sub_tags::Model::create_sub_tag(&ctx.db, params).await?;
    let response: SubTagResponse = sub_tag.into();
    format::json(response)
}

#[debug_handler]
pub async fn update(
    State(ctx): State<AppContext>,
    Path(id): Path<i32>,
    Json(params): Json<UpdateParams>,
) -> Result<Response> {
    let sub_tag = sub_tags::Model::update_sub_tag(&ctx.db, id, params).await?;
    let response: SubTagResponse = sub_tag.into();
    format::json(response)
}

#[debug_handler]
pub async fn delete(State(ctx): State<AppContext>, Path(id): Path<i32>) -> Result<Response> {
    let sub_tag = sub_tags::Entity::find_by_id(id)
        .one(&ctx.db)
        .await?
        .ok_or_else(|| Error::NotFound)?;
    sub_tag.delete(&ctx.db).await?;
    format::empty()
}

pub fn routes() -> Routes {
    Routes::new()
        .prefix("api/sub_tags")
        .add("/", route_get(list).post(create))
        .add("/{id}", route_get(get).put(update).delete(delete))
}
