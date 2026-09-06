use utoipa::{OpenApi, openapi};

use super::{
  controller,
  model::{SmsLoginRequest, SmsSendRequest, SmsSendResponse},
};
use crate::modules::user::model::UserResponse;

#[derive(OpenApi)]
#[openapi(
    paths(controller::send_code, controller::login, controller::logout),
    components(schemas(SmsSendRequest, SmsSendResponse, SmsLoginRequest, UserResponse)),
    tags((name = "auth", description = "SMS verification-code authentication")),
)]
pub struct AuthApiDoc;

pub fn build() -> openapi::OpenApi {
  AuthApiDoc::openapi()
}
