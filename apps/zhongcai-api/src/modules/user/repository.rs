use super::model::{NewUser, User};
use crate::{schemas::table::users, services::DBPostgres, utils::to_u32};
use anyhow::{Result, anyhow};
use diesel::prelude::*;

pub async fn find_all(
  db: &DBPostgres,
  offset: i64,
  limit: i64,
) -> Result<(Vec<User>, u32)> {
  let count = db
    .execute(move |conn| {
      users::table
        .count()
        .first::<i64>(conn)
        .map_err(|e| anyhow!("DB_ERROR: {}", e))
    })
    .await?;

  let results: Vec<User> = db
    .execute(move |conn| {
      users::table
        .order(users::created_at.desc())
        .offset(offset)
        .limit(limit)
        .select(User::as_select())
        .load(conn)
        .map_err(|e| anyhow!("DB_ERROR: {}", e))
    })
    .await?;

  Ok((results, to_u32(count)))
}

/// Find a user by primary key. Returns `None` if absent.
pub async fn find_by_id(
  db: &DBPostgres,
  uid: String,
) -> Result<Option<User>> {
  db.execute(move |conn| {
    users::table
      .filter(users::id.eq(&uid))
      .select(User::as_select())
      .first(conn)
      .optional()
      .map_err(|e| anyhow!("DB_ERROR: {}", e))
  })
  .await
}

/// Find a user by phone number. Returns `None` if not found.
pub async fn find_by_phone(
  db: &DBPostgres,
  phone: &str,
) -> Result<Option<User>> {
  let phone = phone.to_string();
  db.execute(move |conn| {
    users::table
      .filter(users::phone.eq(&phone))
      .select(User::as_select())
      .first(conn)
      .optional()
      .map_err(|e| anyhow!("DB_ERROR: {}", e))
  })
  .await
}

/// Insert a new user row and return the created record.
/// Maps `UniqueViolation` to `UNIQUE_VIOLATION`.
pub async fn insert(
  db: &DBPostgres,
  new_user: NewUser,
) -> Result<User> {
  let uid = new_user.id.clone();
  db.transaction(move |conn| {
    diesel::insert_into(users::table)
      .values(&new_user)
      .execute(conn)
      .map_err(|e| match e {
        diesel::result::Error::DatabaseError(
          diesel::result::DatabaseErrorKind::UniqueViolation,
          _,
        ) => anyhow!("UNIQUE_VIOLATION"),
        other => anyhow!("DB error: {}", other),
      })?;

    users::table
      .filter(users::id.eq(&uid))
      .select(User::as_select())
      .first(conn)
      .map_err(|e| anyhow!("DB_ERROR: {}", e))
  })
  .await
}
