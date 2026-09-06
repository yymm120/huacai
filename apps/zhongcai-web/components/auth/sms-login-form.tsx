"use client";

import LoadingDots from "components/loading-dots";
import { authApi, authErrorMessage } from "lib/api";
import { useAuth } from "lib/auth-context";
import { inputClass } from "lib/utils";
import {
  FormEvent,
  MouseEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import { toast } from "sonner";

const PHONE_RE = /^1\d{10}$/;
const COOLDOWN = 60;

/** 手机号 + 短信验证码登录表单（后台登录页与个人中心共用）。 */
export function SmsLoginForm({ onSuccess }: { onSuccess?: () => void }) {
  const { login } = useAuth();
  const [sending, setSending] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current) clearInterval(timerRef.current);
    },
    [],
  );

  const startCountdown = () => {
    setCountdown(COOLDOWN);
    timerRef.current = setInterval(() => {
      setCountdown((s) => {
        if (s <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
  };

  const onSend = async (e: MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    const form = e.currentTarget.form as HTMLFormElement;
    const phone = String(new FormData(form).get("phone") || "").trim();
    if (!PHONE_RE.test(phone)) {
      toast.error("请输入正确的 11 位手机号");
      return;
    }
    setSending(true);
    try {
      const { data } = await authApi.sendSms(phone);
      startCountdown();
      toast.success("验证码已发送", {
        description: data?.debugCode
          ? `调试验证码：${data.debugCode}`
          : "请查收短信",
      });
    } catch (err) {
      toast.error(authErrorMessage(err instanceof Error ? err.message : "发送失败"));
    } finally {
      setSending(false);
    }
  };

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const phone = String(fd.get("phone") || "").trim();
    const code = String(fd.get("code") || "").trim();
    if (!PHONE_RE.test(phone)) {
      toast.error("请输入正确的 11 位手机号");
      return;
    }
    if (code.length !== 6) {
      toast.error("请输入 6 位验证码");
      return;
    }
    setSubmitting(true);
    try {
      const user = await login(phone, code);
      toast.success("登录成功", { description: `欢迎回来，${user.username}` });
      onSuccess?.();
    } catch (err) {
      toast.error(authErrorMessage(err instanceof Error ? err.message : "登录失败"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="space-y-4" onSubmit={onSubmit}>
      <div>
        <label className="text-sm font-medium text-neutral-700">手机号</label>
        <input
          name="phone"
          type="tel"
          required
          maxLength={11}
          placeholder="11 位手机号"
          autoComplete="tel"
          className={`${inputClass} mt-1`}
        />
      </div>
      <div>
        <label className="text-sm font-medium text-neutral-700">验证码</label>
        <div className="mt-1 flex gap-2">
          <input
            name="code"
            type="text"
            required
            inputMode="numeric"
            maxLength={6}
            placeholder="6 位数字"
            autoComplete="one-time-code"
            className={`${inputClass} flex-1`}
          />
          <button
            type="button"
            onClick={onSend}
            disabled={sending || countdown > 0}
            className="shrink-0 rounded-lg border border-neutral-200 px-4 text-sm text-neutral-600 transition-colors hover:border-neutral-300 hover:text-black disabled:cursor-not-allowed disabled:opacity-50"
          >
            {countdown > 0
              ? `${countdown}s 后重发`
              : sending
                ? "发送中…"
                : "获取验证码"}
          </button>
        </div>
      </div>
      <button
        type="submit"
        disabled={submitting}
        className="gradient-bg flex w-full items-center justify-center gap-2 rounded-lg p-4 text-sm font-medium text-white transition-all hover:opacity-90 active:scale-[0.98] disabled:opacity-60"
      >
        {submitting ? (
          <>
            <LoadingDots className="bg-white" />
            正在登录…
          </>
        ) : (
          "登录 / 注册"
        )}
      </button>
      <p className="text-center text-xs text-neutral-400">
        未注册的手机号验证通过后将自动创建账号
      </p>
    </form>
  );
}
