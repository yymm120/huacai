import { LoginForm } from "components/admin/login-form";
import { LogoSquare } from "components/logo";

export const metadata = {
  title: "登录",
};

export default function AdminLoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-neutral-50 px-4">
      <div className="w-full max-w-sm animate-fadeUp">
        <div className="rounded-lg border border-neutral-200 bg-white p-8 shadow-sm">
          <div className="flex flex-col items-center">
            <LogoSquare />
            <h1 className="mt-4 text-lg font-semibold tracking-tight">
              众采后台登录
            </h1>
            <p className="mt-1 text-sm text-neutral-500">
              使用手机号 + 短信验证码登录
            </p>
          </div>
          <LoginForm />
        </div>
        <p className="mt-6 text-center text-xs text-neutral-400">
          © {new Date().getFullYear()} 众采平台 · 管理后台
        </p>
      </div>
    </div>
  );
}
