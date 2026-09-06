use crate::{
  models::{Environment, SmsCodeStore},
  services::HttpError,
  utils::sms,
};

/// Issue a verification code and send it via SMS.
///
/// Returns `Some(code)` only in mock mode so the handler can echo it back
/// for local development; returns `None` when a real SMS was sent.
pub async fn send_code(
  env: &Environment,
  store: &SmsCodeStore,
  phone: &str,
) -> Result<Option<String>, HttpError> {
  let code = store
    .issue(phone)
    .await
    .ok_or(HttpError::ERR041)?; // 60s resend cooldown

  sms::send_verification_code(env, phone, &code)
    .await
    .map_err(HttpError::ERR500)?;

  Ok(env.sms_mock.then_some(code))
}
