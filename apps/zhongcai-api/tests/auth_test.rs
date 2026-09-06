mod common;

use common::TestApp;

const PHONE: &str = "13800138000";

#[tokio::test]
async fn send_sms_returns_200_with_debug_code() {
  let app = TestApp::spawn().await;
  let resp = app.send_sms(PHONE).await;

  assert_eq!(resp.status(), 200);
  let body: serde_json::Value = resp.json().await.unwrap();
  assert_eq!(body["success"], true);
  let code = body["data"]["debugCode"].as_str().unwrap();
  assert_eq!(code.len(), 6);
}

#[tokio::test]
async fn send_sms_twice_within_cooldown_returns_429() {
  let app = TestApp::spawn().await;

  let first = app.send_sms(PHONE).await;
  assert_eq!(first.status(), 200);

  let second = app.send_sms(PHONE).await;
  assert_eq!(second.status(), 429);
}

#[tokio::test]
async fn send_sms_invalid_phone_returns_400() {
  let app = TestApp::spawn().await;
  let resp = app.send_sms("12345").await;

  assert_eq!(resp.status(), 400);
}

#[tokio::test]
async fn login_with_valid_code_returns_200_and_session() {
  let app = TestApp::spawn().await;

  let resp = app.login_with_sms(PHONE).await;
  assert_eq!(resp.status(), 200);
  let body: serde_json::Value = resp.json().await.unwrap();
  assert_eq!(body["success"], true);
  assert_eq!(body["data"]["phone"], PHONE);
  assert!(body["data"]["id"].is_string());
}

#[tokio::test]
async fn login_auto_registers_new_phone() {
  let app = TestApp::spawn().await;

  // First login with an unknown phone creates the user automatically.
  let resp = app.login_with_sms(PHONE).await;
  assert_eq!(resp.status(), 200);

  // The established session can access protected endpoints.
  let me = app
    .client
    .get(format!("{}/users/me", app.address))
    .send()
    .await
    .expect("request failed");
  assert_eq!(me.status(), 200);
  let me_body: serde_json::Value = me.json().await.unwrap();
  assert_eq!(me_body["data"]["phone"], PHONE);
}

#[tokio::test]
async fn login_with_wrong_code_returns_401() {
  let app = TestApp::spawn().await;

  app.send_sms(PHONE).await;
  let resp = app.login(PHONE, "000000").await;
  assert_eq!(resp.status(), 401);
}

#[tokio::test]
async fn login_without_requesting_code_returns_401() {
  let app = TestApp::spawn().await;

  let resp = app.login(PHONE, "123456").await;
  assert_eq!(resp.status(), 401);
}

#[tokio::test]
async fn login_code_is_single_use() {
  let app = TestApp::spawn().await;

  // Request one code, then use it twice — the second login must fail.
  let send_resp = app.send_sms(PHONE).await;
  let send_body: serde_json::Value = send_resp.json().await.unwrap();
  let code = send_body["data"]["debugCode"].as_str().unwrap().to_string();

  let first = app.login(PHONE, &code).await;
  assert_eq!(first.status(), 200);

  let second = app.login(PHONE, &code).await;
  assert_eq!(second.status(), 401);
}

#[tokio::test]
async fn logout_destroys_session_and_blocks_protected_routes() {
  let app = TestApp::spawn().await;

  // Login first (establishes session cookie).
  let login = app.login_with_sms(PHONE).await;
  assert_eq!(login.status(), 200);

  // Logout should destroy the session.
  let logout = app
    .client
    .post(format!("{}/auth/logout", app.address))
    .send()
    .await
    .expect("request failed");
  assert_eq!(logout.status(), 200);

  // The session cookie is gone: /users/me must now return 401.
  let me = app
    .client
    .get(format!("{}/users/me", app.address))
    .send()
    .await
    .expect("request failed");
  assert_eq!(me.status(), 401);
}
