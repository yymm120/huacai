use super::{
  model::{NewUser, User},
  repository,
};
use crate::{
  models::PaginatedResponse,
  modules::user::model::{UserQuery, UserResponse},
  services::{DBPostgres, HttpError},
  utils::to_i64,
};

pub async fn find_by_id(
  db: &DBPostgres,
  uid: String,
) -> Result<User, HttpError> {
  repository::find_by_id(db, uid)
    .await
    .map_err(HttpError::from)?
    .ok_or_else(|| HttpError::ERR500(anyhow::anyhow!("NOT_FOUND")))
}

pub async fn find_by_phone(
  db: &DBPostgres,
  phone: &str,
) -> Result<Option<User>, HttpError> {
  repository::find_by_phone(db, phone)
    .await
    .map_err(HttpError::from)
}

pub async fn create(
  db: &DBPostgres,
  new_user: NewUser,
) -> Result<User, HttpError> {
  repository::insert(db, new_user).await.map_err(HttpError::from)
}

pub async fn find_all(
  db: &DBPostgres,
  query: UserQuery,
) -> Result<PaginatedResponse<UserResponse>, HttpError> {
  let offset = query.pagination.offset();
  let limit = query.pagination.effective_limit();

  let (results, total) = super::repository::find_all(db, offset, to_i64(limit))
    .await
    .map_err(HttpError::from)?;

  let items: Vec<UserResponse> = results.into_iter().map(Into::into).collect();

  Ok(PaginatedResponse::new(
    items,
    query.pagination.page,
    query.pagination.effective_limit(),
    total,
  ))
}
