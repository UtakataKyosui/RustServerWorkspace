use loco_rs::schema::*;
use sea_orm_migration::prelude::*;

#[derive(DeriveMigrationName)]
pub struct Migration;

#[async_trait::async_trait]
impl MigrationTrait for Migration {
    async fn up(&self, m: &SchemaManager) -> Result<(), DbErr> {
        create_table(
            m,
            "item_sub_tags",
            &[("id", ColType::PkAuto)],
            &[("items", "item_id"), ("sub_tags", "sub_tag_id")],
        )
        .await?;

        // Add unique constraint on item_id and sub_tag_id combination
        m.create_index(
            sea_orm_migration::prelude::Index::create()
                .name("idx_item_sub_tags_unique")
                .table(Alias::new("item_sub_tags"))
                .col(Alias::new("item_id"))
                .col(Alias::new("sub_tag_id"))
                .unique()
                .to_owned(),
        )
        .await?;

        Ok(())
    }

    async fn down(&self, m: &SchemaManager) -> Result<(), DbErr> {
        drop_table(m, "item_sub_tags").await?;
        Ok(())
    }
}
