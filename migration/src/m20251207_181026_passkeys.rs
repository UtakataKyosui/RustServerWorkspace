use loco_rs::schema::*;
use sea_orm_migration::prelude::*;

#[derive(DeriveMigrationName)]
pub struct Migration;

#[async_trait::async_trait]
impl MigrationTrait for Migration {
    async fn up(&self, m: &SchemaManager) -> Result<(), DbErr> {
        create_table(m, "passkeys",
            &[
            
            ("id", ColType::PkAuto),
            
            ("credential_id", ColType::Text),
            ("webauthn_user_id", ColType::Text),
            ("public_key", ColType::Text),
            ("deviceType", ColType::Text),
            ("counter", ColType::Integer),
            ("backup", ColType::Boolean),
            ("transports", ColType::Text),
            ],
            &[
            ("users", "user_id"),
            ]
        ).await
    }

    async fn down(&self, m: &SchemaManager) -> Result<(), DbErr> {
        drop_table(m, "passkeys").await
    }
}
