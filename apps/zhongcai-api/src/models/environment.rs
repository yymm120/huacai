use crate::services::DBPostgres;
use std::collections::HashMap;
use std::sync::Arc;
use std::time::{Duration, Instant};
use tokio::sync::RwLock;

/// Deployment environment the application is running in.
#[derive(Clone, Debug)]
pub enum AppEnv {
  /// Local development machine.
  Local,
  /// Staging / pre-production environment.
  Staging,
  /// Live production environment.
  Production,
}

impl std::fmt::Display for AppEnv {
  fn fmt(
    &self,
    f: &mut std::fmt::Formatter<'_>,
  ) -> std::fmt::Result {
    match self {
      AppEnv::Local => write!(f, "local"),
      AppEnv::Staging => write!(f, "staging"),
      AppEnv::Production => write!(f, "production"),
    }
  }
}

impl std::str::FromStr for AppEnv {
  type Err = String;

  fn from_str(s: &str) -> Result<Self, Self::Err> {
    match s.to_lowercase().as_str() {
      "local" => Ok(AppEnv::Local),
      "staging" | "stag" => Ok(AppEnv::Staging),
      "production" | "prod" => Ok(AppEnv::Production),
      _ => Err(format!("INVALID_ENVIRONMENT {}", s)),
    }
  }
}

/// Runtime configuration loaded from environment variables at startup.
#[derive(Debug, Clone)]
pub struct Environment {
  /// Active deployment environment (local / staging / production).
  pub mode: AppEnv,
  /// Session cookie signing secret.
  pub secret: String,
  /// TCP port the HTTP server listens on.
  pub port: u16,
  /// Database connection URL.
  pub database_url: String,
  /// Request timeout in seconds.
  pub timeout: u64,
  /// Allowed CORS origins.
  pub cors_origins: Vec<String>,
  /// Directory where log files are written.
  pub log_dir: String,
  /// When true, SMS is mocked in dev: no real request, code logged.
  pub sms_mock: bool,
  /// Aliyun AccessKey ID for SMS (`dysmsapi`).
  pub aliyun_access_key_id: String,
  /// Aliyun AccessKey Secret for SMS.
  pub aliyun_access_key_secret: String,
  /// Aliyun approved SMS sign name.
  pub sms_sign_name: String,
  /// Aliyun approved SMS verification-code template code.
  pub sms_template_code: String,
}

/// In-memory SMS verification code store (dev grade: resets on restart).
#[derive(Default)]
pub struct SmsCodeStore {
  inner: RwLock<HashMap<String, SmsCodeEntry>>,
}

impl std::fmt::Debug for SmsCodeStore {
  fn fmt(
    &self,
    f: &mut std::fmt::Formatter<'_>,
  ) -> std::fmt::Result {
    f.debug_struct("SmsCodeStore").finish()
  }
}

/// Resend cooldown (60s) and code validity window (5 min).
pub const SMS_RESEND_COOLDOWN: Duration = Duration::from_secs(60);
pub const SMS_CODE_TTL: Duration = Duration::from_secs(300);

struct SmsCodeEntry {
  code: String,
  expires_at: Instant,
  last_sent_at: Instant,
}

impl SmsCodeStore {
  pub fn new() -> Self {
    Self::default()
  }

  /// Generate + store a 6-digit code if the resend cooldown has passed.
  /// Returns `Some(code)` when a code may be sent (also used to log it in mock mode).
  pub async fn issue(&self, phone: &str) -> Option<String> {
    let mut map = self.inner.write().await;
    let now = Instant::now();
    if let Some(e) = map.get(phone) {
      if now.duration_since(e.last_sent_at) < SMS_RESEND_COOLDOWN {
        return None;
      }
    }
    let code = format!("{:06}", rand::random::<u32>() % 1_000_000);
    map.insert(
      phone.to_string(),
      SmsCodeEntry {
        code: code.clone(),
        expires_at: now + SMS_CODE_TTL,
        last_sent_at: now,
      },
    );
    Some(code)
  }

  /// Verify a code (exists, matches, not expired); one-time use, removed after check.
  pub async fn verify(&self, phone: &str, code: &str) -> bool {
    let mut map = self.inner.write().await;
    let ok = matches!(
      map.get(phone),
      Some(e) if e.code == code && Instant::now() < e.expires_at
    );
    map.remove(phone);
    ok
  }
}

/// Shared application state injected into every handler via Axum's `State` extractor.
#[derive(Debug, Clone)]
pub struct AppState {
  /// Resolved runtime configuration.
  pub env: Environment,
  /// PostgreSQL database connection pool.
  pub db: DBPostgres,
  /// In-memory SMS verification code store.
  pub sms: Arc<SmsCodeStore>,
}
