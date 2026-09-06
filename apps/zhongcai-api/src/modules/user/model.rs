use crate::{models::PaginationQuery, schemas::table::users};
use diesel::prelude::*;
use serde::{Deserialize, Serialize};
use utoipa::ToSchema;

/// Full user record queried from the database.
#[derive(Debug, Clone, Queryable, Selectable, Identifiable)]
#[diesel(table_name = users)]
#[diesel(check_for_backend(diesel::pg::Pg))]
pub struct User {
  /// Unique user ID (UUID v7).
  pub id: String,
  /// Phone number — unique login identifier (SMS verification code).
  pub phone: String,
  /// Display name.
  pub username: String,
  /// ISO-8601 creation timestamp.
  pub created_at: String,
  /// ISO-8601 last-updated timestamp.
  pub updated_at: String,
}

impl axum_login::AuthUser for User {
  type Id = String;

  fn id(&self) -> String {
    self.id.clone()
  }

  fn session_auth_hash(&self) -> &[u8] {
    self.id.as_bytes()
  }
}

impl std::fmt::Display for User {
  fn fmt(
    &self,
    f: &mut std::fmt::Formatter<'_>,
  ) -> std::fmt::Result {
    write!(f, "{}", self.id)
  }
}

/// New user record for INSERT into the database.
#[derive(Debug, Clone, Insertable)]
#[diesel(table_name = users)]
pub struct NewUser {
  /// Unique user ID (UUID v7).
  pub id: String,
  /// Phone number (unique).
  pub phone: String,
  /// Display name.
  pub username: String,
  /// ISO-8601 creation timestamp.
  pub created_at: String,
  /// ISO-8601 last-updated timestamp.
  pub updated_at: String,
}

/// Public user DTO returned in API responses.
#[derive(Debug, Clone, Serialize, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct UserResponse {
  /// Unique user ID (UUID v7).
  pub id: String,
  /// Phone number.
  pub phone: String,
  /// Display name.
  pub username: String,
  /// ISO-8601 creation timestamp.
  pub created_at: String,
  /// ISO-8601 last-updated timestamp.
  pub updated_at: String,
}

impl From<User> for UserResponse {
  fn from(u: User) -> Self {
    UserResponse {
      id: u.id,
      phone: u.phone,
      username: u.username,
      created_at: u.created_at,
      updated_at: u.updated_at,
    }
  }
}

/// Query parameters for `GET /users` — pagination plus optional filters.
#[derive(Debug, Clone, Deserialize)]
pub struct UserQuery {
  /// Shared pagination fields (`page`, `limit`).
  #[serde(flatten)]
  pub pagination: PaginationQuery,
  /// Filter results to users whose phone contains this value.
  pub phone: Option<String>,
}
