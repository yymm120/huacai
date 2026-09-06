use crate::{
  models::SmsCodeStore,
  modules::user::{model::{NewUser, User}, repository as user_repository},
  services::{DBPostgres, HttpError},
  utils::generate_id,
};
use async_trait::async_trait;
use axum_login::AuthnBackend;
use chrono::Utc;
use std::sync::Arc;

/// axum-login backend: verifies the SMS code, then loads-or-creates the user.
#[derive(Debug, Clone)]
pub struct AuthBackend {
  pub db: DBPostgres,
  pub sms: Arc<SmsCodeStore>,
}

/// Credentials submitted to `POST /auth/sms/login`.
#[derive(Debug, Clone)]
pub struct Credentials {
  pub phone: String,
  pub code: String,
}

#[async_trait]
impl AuthnBackend for AuthBackend {
  type User = User;
  type Credentials = Credentials;
  type Error = HttpError;

  /// Restore a user from the session-stored id.
  async fn get_user(&self, user_id: &String) -> Result<Option<Self::User>, Self::Error> {
    user_repository::find_by_id(&self.db, user_id.clone())
      .await
      .map_err(HttpError::from)
  }

  /// One-time code check, then find-or-create the user by phone.
  async fn authenticate(
    &self,
    cred: Credentials,
  ) -> Result<Option<Self::User>, Self::Error> {
    if !self.sms.verify(&cred.phone, &cred.code).await {
      return Err(HttpError::ERR042);
    }

    let user = match user_repository::find_by_phone(&self.db, &cred.phone)
      .await
      .map_err(HttpError::from)?
    {
      Some(u) => u,
      None => {
        // 自动注册：新手机号首次验证通过即建号，用户名默认 `user_<手机尾号4位>`
        let now = Utc::now();
        let username = format!("user_{}", &cred.phone[7..]);
        let new_user = NewUser {
          id: generate_id().to_string(),
          phone: cred.phone,
          username,
          created_at: now.to_rfc3339(),
          updated_at: now.to_rfc3339(),
        };
        user_repository::insert(&self.db, new_user)
          .await
          .map_err(HttpError::from)?
      }
    };

    Ok(Some(user))
  }
}
