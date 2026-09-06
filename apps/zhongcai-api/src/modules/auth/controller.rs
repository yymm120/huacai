use super::{
  backend::Credentials,
  model::{SmsLoginRequest, SmsSendRequest, SmsSendResponse},
  service,
};
use crate::{
  extractors::{AuthSession, BodyJson},
  models::AppState,
  modules::user::model::UserResponse,
  services::{HttpError, HttpErrorFormat, HttpResponse, HttpResponseFormat, http_error},
};
use axum::{extract::State, response::IntoResponse};
use axum_login::Error as LoginError;
use std::sync::Arc;

#[utoipa::path(
    post,
    path = "/auth/sms/send",
    tag = "auth",
    request_body = SmsSendRequest,
    responses(
        (status = 200, description = "Verification code sent", body = HttpResponseFormat<SmsSendResponse>),
        (status = 400, description = "Validation error", body = HttpErrorFormat,
            examples(
            ("INVALID_VALIDATION" = (value = json!({"success": false, "message": "ERR034|INVALID_VALIDATION:phone|invalid_phone|..."})))
            )),
        (status = 429, description = "Resend too frequent", body = HttpErrorFormat,
            examples(
            ("SMS_SEND_TOO_FREQUENT" = (value = json!({"success": false, "message": "ERR041|SMS_SEND_TOO_FREQUENT"})))
            ))
    )
)]
/// — issue a 6-digit verification code to the given phone number (60s cooldown, 5min validity).
pub async fn send_code(
  State(state): State<Arc<AppState>>,
  BodyJson(body): BodyJson<SmsSendRequest>,
) -> http_error::Result<impl IntoResponse> {
  let code = service::send_code(&state.env, &state.sms, &body.phone).await?;

  // Mock 模式回显验证码，方便本地开发调试
  let data = code.map(|debug_code| SmsSendResponse { debug_code });
  Ok(HttpResponse::new("CODE_SENT", axum::http::StatusCode::OK, data))
}

#[utoipa::path(
    post,
    path = "/auth/sms/login",
    tag = "auth",
    request_body = SmsLoginRequest,
    responses(
        (status = 200, description = "Login successful, session cookie set", body = HttpResponseFormat<UserResponse>),
        (status = 400, description = "Validation error", body = HttpErrorFormat,
            examples(
            ("INVALID_VALIDATION" = (value = json!({"success": false, "message": "ERR034|INVALID_VALIDATION:code|length|Code must be exactly 6 digits"})))
            )),
        (status = 401, description = "Invalid or expired code", body = HttpErrorFormat,
            examples(
            ("SMS_CODE_INVALID_OR_EXPIRED" = (value = json!({"success": false, "message": "ERR042|SMS_CODE_INVALID_OR_EXPIRED"})))
            ))
    )
)]
/// — verify the code, find-or-create the user, and establish a session cookie.
pub async fn login(
  AuthSession(mut auth_session): AuthSession,
  BodyJson(body): BodyJson<SmsLoginRequest>,
) -> http_error::Result<impl IntoResponse> {
  let user = match auth_session
    .authenticate(Credentials {
      phone: body.phone,
      code: body.code,
    })
    .await
  {
    Ok(Some(user)) => user,
    Ok(None) => return Err(HttpError::ERR042),
    Err(LoginError::Backend(err)) => return Err(err),
    Err(LoginError::Session(_)) => return Err(HttpError::ERR043),
  };

  auth_session
    .login(&user)
    .await
    .map_err(|_| HttpError::ERR043)?;

  Ok(HttpResponse::ok(UserResponse::from(user), "LOGIN_SUCCESS"))
}

#[utoipa::path(
    post,
    path = "/auth/logout",
    tag = "auth",
    responses(
        (status = 200, description = "Logged out, session destroyed", body = HttpResponseFormat),
        (status = 401, description = "Not logged in", body = HttpErrorFormat)
    )
)]
/// — destroy the current session and clear the session cookie.
pub async fn logout(
  AuthSession(mut auth_session): AuthSession,
) -> http_error::Result<impl IntoResponse> {
  auth_session
    .logout()
    .await
    .map_err(|_| HttpError::ERR043)?;

  Ok(HttpResponse::new(
    "LOGOUT_SUCCESS",
    axum::http::StatusCode::OK,
    None::<serde_json::Value>,
  ))
}
