//! `SeaORM` Entity

use sea_orm::entity::prelude::*;
use serde::{Deserialize, Serialize};

#[derive(Clone, Debug, PartialEq, DeriveEntityModel, Eq, Serialize, Deserialize)]
#[sea_orm(table_name = "sub_tags")]
pub struct Model {
    pub created_at: DateTimeWithTimeZone,
    pub updated_at: DateTimeWithTimeZone,
    #[sea_orm(primary_key)]
    pub id: i32,
    #[sea_orm(unique)]
    pub name: String,
    pub description: Option<String>,
}

#[derive(Copy, Clone, Debug, EnumIter, DeriveRelation)]
pub enum Relation {
    #[sea_orm(has_many = "super::item_sub_tags::Entity")]
    ItemSubTags,
}

impl Related<super::item_sub_tags::Entity> for Entity {
    fn to() -> RelationDef {
        Relation::ItemSubTags.def()
    }
}

impl Related<super::items::Entity> for Entity {
    fn to() -> RelationDef {
        super::item_sub_tags::Relation::Items.def()
    }

    fn via() -> Option<RelationDef> {
        Some(super::item_sub_tags::Relation::SubTags.def().rev())
    }
}

impl ActiveModelBehavior for ActiveModel {}
