#![allow(elided_lifetimes_in_paths)]
#![allow(clippy::wildcard_imports)]
pub use sea_orm_migration::prelude::*;
mod m20220101_000001_users;
mod m20241207_000001_main_tags;
mod m20241207_000002_sub_tags;
mod m20241207_000003_storage_locations;
mod m20241207_000004_items;
mod m20241207_000005_item_sub_tags;

mod m20251207_181026_passkeys;
pub struct Migrator;

#[async_trait::async_trait]
impl MigratorTrait for Migrator {
    fn migrations() -> Vec<Box<dyn MigrationTrait>> {
        vec![
            Box::new(m20220101_000001_users::Migration),
            Box::new(m20241207_000001_main_tags::Migration),
            Box::new(m20241207_000002_sub_tags::Migration),
            Box::new(m20241207_000003_storage_locations::Migration),
            Box::new(m20241207_000004_items::Migration),
            Box::new(m20241207_000005_item_sub_tags::Migration),
            Box::new(m20251207_181026_passkeys::Migration),
            // inject-above (do not remove this comment)
        ]
    }
}