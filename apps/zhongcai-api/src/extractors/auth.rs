use crate::{modules::auth::backend::AuthBackend, services::HttpError};
use axum::{extract::FromRequestParts, http::request::Parts};
use axum_login::AuthSession as LoginSession;

/// The authenticated user resolved from the session cookie.
///
/// Implemented directly against axum 0.8's `FromRequestParts` by reading the
/// `AuthSession` extension installed by axum-login's `AuthManager` middleware —
/// this avoids depending on axum-login's own extractor, which targets axum 0.7.
#[derive(Debug, Clone)]
pub struct AuthUser {
  pub user_id: String,
}

impl<S> FromRequestParts<S> for AuthUser
where
  S: Send + Sync,
{
  type Rejection = HttpError;

  async fn from_request_parts(
    parts: &mut Parts,
    _state: &S,
  ) -> Result<Self, Self::Rejection> {
    let session = parts
      .extensions
      .get::<LoginSession<AuthBackend>>()
      .ok_or(HttpError::ERR021)?;
    let user = session.user.clone().ok_or(HttpError::ERR021)?;
    Ok(AuthUser { user_id: user.id })
  }
}

/// Mutable handle to the underlying axum-login session (for login/logout).
///
/// Clones the `AuthSession` out of the request extensions; the underlying
/// tower-sessions `Session` is `Arc`-shared, so mutations persist across the
/// response and are written back to the session store / cookie.
#[derive(Debug, Clone)]
pub struct AuthSession(pub LoginSession<AuthBackend>);

impl<S> FromRequestParts<S> for AuthSession
where
  S: Send + Sync,
{
  type Rejection = HttpError;

  async fn from_request_parts(
    parts: &mut Parts,
    _state: &S,
  ) -> Result<Self, Self::Rejection> {
    parts
      .extensions
      .get::<LoginSession<AuthBackend>>()
      .cloned()
      .map(AuthSession)
      .ok_or(HttpError::ERR021)
  }
}
