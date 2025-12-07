//! `SeaORM` Entity

use sea_orm::entity::prelude::*;
use serde::{Deserialize, Serialize};

#[derive(Clone, Debug, PartialEq, DeriveEntityModel, Eq, Serialize, Deserialize)]
#[sea_orm(table_name = "items")]
pub struct Model {
    pub created_at: DateTimeWithTimeZone,
    pub updated_at: DateTimeWithTimeZone,
    #[sea_orm(primary_key)]
    pub id: i32,
    pub name: String,
    pub description: Option<String>,
    pub main_tag_id: i32,
    pub storage_location_id: Option<i32>,
}

#[derive(Copy, Clone, Debug, EnumIter, DeriveRelation)]
pub enum Relation {
    #[sea_orm(
        belongs_to = "super::main_tags::Entity",
        from = "Column::MainTagId",
        to = "super::main_tags::Column::Id"
    )]
    MainTags,
    #[sea_orm(
        belongs_to = "super::storage_locations::Entity",
        from = "Column::StorageLocationId",
        to = "super::storage_locations::Column::Id"
    )]
    StorageLocations,
    #[sea_orm(has_many = "super::item_sub_tags::Entity")]
    ItemSubTags,
}

impl Related<super::main_tags::Entity> for Entity {
    fn to() -> RelationDef {
        Relation::MainTags.def()
    }
}

impl Related<super::storage_locations::Entity> for Entity {
    fn to() -> RelationDef {
        Relation::StorageLocations.def()
    }
}

impl Related<super::item_sub_tags::Entity> for Entity {
    fn to() -> RelationDef {
        Relation::ItemSubTags.def()
    }
}

impl Related<super::sub_tags::Entity> for Entity {
    fn to() -> RelationDef {
        super::item_sub_tags::Relation::SubTags.def()
    }

    fn via() -> Option<RelationDef> {
        Some(super::item_sub_tags::Relation::Items.def().rev())
    }
}

impl ActiveModelBehavior for ActiveModel {}
