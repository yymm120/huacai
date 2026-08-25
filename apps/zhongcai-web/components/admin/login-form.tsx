"use client";

import LoadingDots from "components/loading-dots";
import { inputClass } from "lib/utils";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { toast } from "sonner";

/** 后台登录表单（客户端：加载态 + 成功反馈 + 跳转）。 */
export function LoginForm() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);
    // 模拟登录；接入后端后替换为 API 调用
    setTimeout(() => {
      setSubmitting(false);
      toast.success("登录成功", {
        description: "欢迎回来",
      });
      router.push("/admin");
    }, 1000);
  };

  return (
    <form className="mt-8 space-y-4" onSubmit={onSubmit}>
      <div>
        <label className="text-sm font-medium text-neutral-700">账号</label>
        <input
          type="text"
          required
          placeholder="admin"
          className={`${inputClass} mt-1`}
        />
      </div>
      <div>
        <label className="text-sm font-medium text-neutral-700">密码</label>
        <input
          type="password"
          required
          placeholder="••••••••"
          className={`${inputClass} mt-1`}
        />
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
          "登录"
        )}
      </button>
    </form>
  );
}
