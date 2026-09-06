/**
 * 后端 API 客户端（对接 apps/zhongcai-api，默认端口 3099）。
 * 认证基于 session cookie（axum-login）：登录后由浏览器自动携带/管理 cookie，无 token。
 * fetch 均带 credentials:"include"，以支持前端跨端口（3000→3099）携带会话 cookie。
 */

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:3099";

/** 与后端 UserResponse 对齐。 */
export interface AuthUser {
  id: string;
  phone: string;
  username: string;
  createdAt: string;
  updatedAt: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

// ─── 基础请求 ───────────────────────────────────

async function request<T>(
  path: string,
  init: RequestInit = {},
): Promise<ApiResponse<T>> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...init.headers,
    },
  });
  const json = (await res.json().catch(() => ({}))) as Partial<ApiResponse<T>>;
  if (!res.ok || json.success === false) {
    throw new Error(json.message || `请求失败（${res.status}）`);
  }
  return json as ApiResponse<T>;
}

// ─── 认证接口 ───────────────────────────────────

export const authApi = {
  /** 发送短信验证码（60s 冷却）。mock/debug 模式下 data.debugCode 会回显验证码。 */
  sendSms: (phone: string) =>
    request<{ debugCode?: string }>("/auth/sms/send", {
      method: "POST",
      body: JSON.stringify({ phone }),
    }),

  /** 验证码登录（新手机号自动注册），成功后后端写入会话 cookie。 */
  login: (phone: string, code: string) =>
    request<AuthUser>("/auth/sms/login", {
      method: "POST",
      body: JSON.stringify({ phone, code }),
    }),

  /** 登出：销毁服务端会话并清除 cookie。 */
  logout: () =>
    request<unknown>("/auth/logout", {
      method: "POST",
    }),

  /** 获取当前登录用户（会话 cookie 失效时抛 401）。 */
  getMe: () => request<AuthUser>("/users/me"),
};

/** 后端错误码 → 中文提示（message 形如 "ERR042|SMS_CODE_INVALID_OR_EXPIRED"）。 */
export function authErrorMessage(message: string): string {
  const code = message.split("|")[0] ?? "";
  const map: Record<string, string> = {
    ERR021: "未登录或登录已失效，请重新登录",
    ERR034: "输入格式不正确，请检查手机号与验证码",
    ERR041: "验证码发送太频繁，请 60 秒后再试",
    ERR042: "验证码错误或已过期，请重新获取",
    ERR043: "服务器开小差了，请稍后重试",
    ERR500: "发送失败，请稍后重试",
  };
  return map[code] || message;
}
