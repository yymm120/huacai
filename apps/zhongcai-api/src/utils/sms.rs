use crate::models::Environment;
use anyhow::{Result, anyhow};
use base64::Engine;
use hmac::{Hmac, Mac};
use sha1::Sha1;
use std::collections::BTreeMap;

type HmacSha1 = Hmac<Sha1>;

/// Aliyun RPC 签名：除字母数字与 `-` `_` `.` `~` 外全部按 UTF-8 编码为 `%XX`（大写）。
fn percent_encode(s: &str) -> String {
  let mut out = String::with_capacity(s.len());
  for &b in s.as_bytes() {
    match b {
      b'A'..=b'Z' | b'a'..=b'z' | b'0'..=b'9' | b'-' | b'_' | b'.' | b'~' => out.push(b as char),
      _ => out.push_str(&format!("%{b:02X}")),
    }
  }
  out
}

/// 按 V2 签名机制对全部参数（公共 + 业务）生成签名值（Base64(HMAC-SHA1)）。
fn sign(access_key_secret: &str, params: &BTreeMap<String, String>) -> String {
  let canonical = params
    .iter()
    .map(|(k, v)| format!("{}={}", percent_encode(k), percent_encode(v)))
    .collect::<Vec<_>>()
    .join("&");
  let string_to_sign = format!("GET&{}&{}", percent_encode("/"), percent_encode(&canonical));

  let mut mac = HmacSha1::new_from_slice(format!("{access_key_secret}&").as_bytes())
    .expect("hmac key too long");
  mac.update(string_to_sign.as_bytes());
  base64::engine::general_purpose::STANDARD.encode(mac.finalize().into_bytes())
}

/// Send a verification code via Aliyun SMS `SendSms` (RPC V2 signature, HMAC-SHA1).
///
/// In mock mode (`SMS_MOCK=true`, dev default) no real SMS is sent — the code is only logged,
/// letting the caller echo it back for local development.
pub async fn send_verification_code(env: &Environment, phone: &str, code: &str) -> Result<()> {
  if env.sms_mock {
    tracing::info!(phone, code, "SMS_MOCK: code issued (no real SMS in dev)");
    return Ok(());
  }

  if env.aliyun_access_key_id.is_empty() || env.aliyun_access_key_secret.is_empty() {
    return Err(anyhow!(
      "SMS config missing: ALIYUN_ACCESS_KEY_ID / ALIYUN_ACCESS_KEY_SECRET"
    ));
  }

  // 公共参数 + 业务参数；BTreeMap 按键排序满足签名的字典序要求
  let mut params = BTreeMap::from([
    ("AccessKeyId".to_string(), env.aliyun_access_key_id.clone()),
    ("Action".to_string(), "SendSms".to_string()),
    ("Format".to_string(), "JSON".to_string()),
    ("PhoneNumbers".to_string(), phone.to_string()),
    ("RegionId".to_string(), "cn-hangzhou".to_string()),
    ("SignName".to_string(), env.sms_sign_name.clone()),
    ("SignatureMethod".to_string(), "HMAC-SHA1".to_string()),
    ("SignatureNonce".to_string(), uuid::Uuid::new_v4().to_string()),
    ("SignatureVersion".to_string(), "1.0".to_string()),
    ("TemplateCode".to_string(), env.sms_template_code.clone()),
    (
      "TemplateParam".to_string(),
      serde_json::json!({ "code": code }).to_string(),
    ),
    (
      "Timestamp".to_string(),
      chrono::Utc::now().format("%Y-%m-%dT%H:%M:%SZ").to_string(),
    ),
    ("Version".to_string(), "2017-05-25".to_string()),
  ]);

  let signature = sign(&env.aliyun_access_key_secret, &params);
  params.insert("Signature".to_string(), signature);

  let query = params
    .iter()
    .map(|(k, v)| format!("{}={}", percent_encode(k), percent_encode(v)))
    .collect::<Vec<_>>()
    .join("&");
  let url = format!("https://dysmsapi.aliyuncs.com/?{query}");

  let resp = reqwest::Client::new()
    .get(url)
    .timeout(std::time::Duration::from_secs(10))
    .send()
    .await
    .map_err(|e| anyhow!("SMS_SEND_FAILED: {e}"))?;

  let status = resp.status();
  let text = resp
    .text()
    .await
    .map_err(|e| anyhow!("SMS_READ_FAILED: {e}"))?;
  let json: serde_json::Value =
    serde_json::from_str(&text).map_err(|e| anyhow!("SMS_RESPONSE_PARSE: {e}"))?;

  // 阿里云成功返回 {"Code":"OK","Message":"OK","BizId":"..."}
  if !status.is_success() || json["Code"].as_str() != Some("OK") {
    return Err(anyhow!(
      "SMS_API_ERROR {status}: {} (requestId={})",
      json["Message"].as_str().unwrap_or(&text),
      json["RequestId"].as_str().unwrap_or("-")
    ));
  }

  tracing::info!(phone, "SMS_SENT");
  Ok(())
}
