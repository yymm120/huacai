use serde::{Deserialize, Serialize};
use utoipa::ToSchema;
use validator::{Validate, ValidationError};

/// Mainland China mobile number: 11 digits, starts with `1`.
fn validate_phone(phone: &str) -> Result<(), ValidationError> {
  if phone.len() == 11 && phone.starts_with('1') && phone.chars().all(|c| c.is_ascii_digit()) {
    Ok(())
  } else {
    Err(ValidationError::new("invalid_phone"))
  }
}

/// Request body for `POST /auth/sms/send`.
#[derive(Debug, Deserialize, Validate, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct SmsSendRequest {
  /// Mobile phone number (11 digits, mainland China).
  #[validate(custom(function = "validate_phone"))]
  pub phone: String,
}

/// Request body for `POST /auth/sms/login`.
#[derive(Debug, Deserialize, Validate, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct SmsLoginRequest {
  /// Mobile phone number (11 digits, mainland China).
  #[validate(custom(function = "validate_phone"))]
  pub phone: String,
  /// 6-digit verification code received via SMS.
  #[validate(length(min = 6, max = 6, message = "Code must be exactly 6 digits"))]
  pub code: String,
}

/// Debug-only payload returned in mock mode (`SMS_MOCK=true`).
#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct SmsSendResponse {
  /// The verification code, only present in mock mode for local development.
  pub debug_code: String,
}
