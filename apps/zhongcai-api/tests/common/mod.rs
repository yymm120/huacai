use zhongcai_api::{
  models::{AppEnv, AppState, Environment, SmsCodeStore},
  modules::auth::backend::AuthBackend,
  modules::AppRoutes,
  services::DBPostgres,
};
use axum_login::{
  AuthManagerLayerBuilder,
  tower_sessions::{Expiry, MemoryStore, SessionManagerLayer, cookie::time},
};
use diesel::RunQueryDsl;
use std::sync::Arc;
use tokio::net::TcpListener;

/// A running test server bound to an ephemeral port, backed by a PostgreSQL test database.
///
/// Requires the `TEST_DATABASE_URL` env var (e.g. `postgres://postgres:pw@localhost:5432/zhongcai_test`).
/// The schema is dropped and recreated on every `spawn()` so tests are isolated and repeatable.
pub struct TestApp {
  pub address: String,
  /// Cookie-enabled client so session auth flows work across requests.
  pub client: reqwest::Client,
  /// Keep the pool alive for the lifetime of TestApp.
  _db: DBPostgres,
}

impl TestApp {
  // 共享 helper：只被部分测试二进制引用（auth_test/user_test），未引用的编译单元会报 dead_code，故统一 allow。
  #[allow(dead_code)]
  /// Spin up a real server on a random port backed by a freshly reset PostgreSQL schema.
  pub async fn spawn() -> Self {
    let database_url = std::env::var("TEST_DATABASE_URL")
      .expect("TEST_DATABASE_URL must be set, e.g. postgres://postgres:pw@localhost:5432/zhongcai_test");
    let db = DBPostgres::new(&database_url).expect("failed to create test DB pool");
    Self::reset_schema(&db).await;

    let sms = Arc::new(SmsCodeStore::new());

    let env = Environment {
      mode: AppEnv::Local,
      secret: "test-secret-key-for-integration-tests".to_string(),
      port: 0, // not used — we bind via TcpListener directly
      database_url,
      timeout: 300,
      cors_origins: vec!["http://localhost:3000".to_string()],
      log_dir: "/tmp".to_string(),
      sms_mock: true,
      aliyun_access_key_id: String::new(),
      aliyun_access_key_secret: String::new(),
      sms_sign_name: String::new(),
      sms_template_code: String::new(),
    };

    let app_state = Arc::new(AppState {
      env,
      db: db.clone(),
      sms: sms.clone(),
    });

    // Same session stack as production server.rs
    let session_layer = SessionManagerLayer::new(MemoryStore::default())
      .with_secure(false)
      .with_expiry(Expiry::OnInactivity(time::Duration::days(7)));
    let auth_layer =
      AuthManagerLayerBuilder::new(AuthBackend { db: db.clone(), sms }, session_layer).build();

    let router = AppRoutes::build(app_state.clone()).layer(auth_layer);

    let listener = TcpListener::bind("127.0.0.1:0")
      .await
      .expect("failed to bind test listener");
    let addr = listener.local_addr().expect("failed to get local address");

    tokio::spawn(async move {
      axum::serve(listener, router)
        .await
        .expect("test server failed");
    });

    TestApp {
      address: format!("http://127.0.0.1:{}", addr.port()),
      client: reqwest::Client::builder()
        .cookie_store(true)
        .build()
        .expect("failed to build test client"),
      _db: db,
    }
  }

  /// Drop and recreate the test schema so every test starts from a clean state.
  async fn reset_schema(db: &DBPostgres) {
    db.transaction(|conn| {
      diesel::sql_query("DROP TABLE IF EXISTS attachments CASCADE").execute(conn)?;
      diesel::sql_query("DROP TABLE IF EXISTS users CASCADE").execute(conn)?;

      diesel::sql_query(
        "CREATE TABLE users (
          id TEXT PRIMARY KEY NOT NULL,
          phone TEXT NOT NULL UNIQUE,
          username TEXT NOT NULL,
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL
        )",
      )
      .execute(conn)?;

      diesel::sql_query(
        "CREATE TABLE attachments (
          id SERIAL PRIMARY KEY,
          user_id TEXT NOT NULL,
          filename TEXT NOT NULL,
          path TEXT NOT NULL,
          mime_type TEXT NOT NULL,
          size INTEGER NOT NULL,
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL
        )",
      )
      .execute(conn)?;

      Ok(())
    })
    .await
    .expect("failed to reset test schema");
  }

  /// Helper: POST /auth/sms/send and return the response body as JSON.
  /// In mock mode the body carries `data.debugCode`.
  #[allow(dead_code)]
  pub async fn send_sms(&self, phone: &str) -> reqwest::Response {
    self
      .client
      .post(format!("{}/auth/sms/send", self.address))
      .json(&serde_json::json!({ "phone": phone }))
      .send()
      .await
      .expect("request failed")
  }

  /// Helper: POST /auth/sms/login with a code and return the response.
  #[allow(dead_code)]
  pub async fn login(&self, phone: &str, code: &str) -> reqwest::Response {
    self
      .client
      .post(format!("{}/auth/sms/login", self.address))
      .json(&serde_json::json!({ "phone": phone, "code": code }))
      .send()
      .await
      .expect("request failed")
  }

  /// Full flow: request a code (mock) then login with it, storing the session cookie.
  #[allow(dead_code)]
  pub async fn login_with_sms(&self, phone: &str) -> reqwest::Response {
    let send_resp = self.send_sms(phone).await;
    assert_eq!(send_resp.status(), 200, "send_sms failed");
    let send_body: serde_json::Value = send_resp.json().await.unwrap();
    let code = send_body["data"]["debugCode"].as_str().expect("debugCode missing");
    self.login(phone, code).await
  }
}
