"use client";

import { SmsLoginForm } from "components/auth/sms-login-form";
import { useRouter } from "next/navigation";

/** 后台认证表单（手机号 + 短信验证码登录，成功后跳转后台首页）。 */
export function LoginForm() {
  const router = useRouter();

  return <SmsLoginForm onSuccess={() => router.push("/admin")} />;
}
