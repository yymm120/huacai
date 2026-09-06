mod common;

use common::TestApp;

const PHONE: &str = "13800138001";

#[tokio::test]
async fn get_me_without_session_returns_401() {
  let app = TestApp::spawn().await;

  let resp = app
    .client
    .get(format!("{}/users/me", app.address))
    .send()
    .await
    .expect("request failed");

  assert_eq!(resp.status(), 401);
}

#[tokio::test]
async fn get_me_with_valid_session_returns_200() {
  let app = TestApp::spawn().await;

  // Login via SMS — the session cookie is stored by the cookie-enabled client.
  let login = app.login_with_sms(PHONE).await;
  assert_eq!(login.status(), 200);

  let resp = app
    .client
    .get(format!("{}/users/me", app.address))
    .send()
    .await
    .expect("request failed");

  assert_eq!(resp.status(), 200);
  let body: serde_json::Value = resp.json().await.unwrap();
  assert_eq!(body["success"], true);
  assert_eq!(body["data"]["phone"], PHONE);
}
