pub mod backend;
pub mod controller;
pub mod doc;
pub mod model;
pub mod service;

use crate::models::AppState;
use axum::{Router, routing::post};
use std::sync::Arc;

pub fn routes() -> Router<Arc<AppState>> {
  Router::new()
    .route("/auth/sms/send", post(controller::send_code))
    .route("/auth/sms/login", post(controller::login))
    .route("/auth/logout", post(controller::logout))
}
