"use client";

import { SmsLoginForm } from "components/auth/sms-login-form";
import { OrderItem, OrderTabs } from "components/me/order-tabs";
import { TabsListSkeleton } from "components/skeletons";
import { useAuth } from "lib/auth-context";
import { useSiteData } from "lib/use-site-data";
import { formatMoney } from "lib/utils";
import { useMemo, useState } from "react";

/** 手机号打码：138****8000。 */
function maskPhone(phone: string): string {
  return phone.length === 11 ? `${phone.slice(0, 3)}****${phone.slice(7)}` : phone;
}

/** 个人中心：真实登录态（手机号/用户名/退出登录）+ 数据驱动的订单列表。 */
export function MeView() {
  const data = useSiteData();
  const { user, loading, logout } = useAuth();
  const [loggingOut, setLoggingOut] = useState(false);

  const orders = useMemo<OrderItem[]>(
    () =>
      data
        ? data.personalOrders.map((o) => ({
            id: o.id,
            title: o.title,
            qty: o.qty,
            delivery: o.delivery,
            amount: formatMoney(o.amountCents),
            status: o.status,
            source: o.source,
          }))
        : [],
    [data],
  );

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-full border border-neutral-200 bg-white text-lg font-medium">
            {user ? user.username?.charAt(0)?.toUpperCase() ?? "我" : "我"}
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">个人中心</h1>
            <p className="mt-0.5 text-sm text-neutral-500">
              {loading
                ? "加载中…"
                : user
                  ? `${maskPhone(user.phone)} · ${user.username}`
                  : data
                    ? `未登录 · 登录后可同步真实账号信息`
                    : ""}
            </p>
          </div>
        </div>
        {user && (
          <button
            onClick={handleLogout}
            disabled={loggingOut}
            className="rounded-full border border-neutral-200 px-5 py-2 text-sm text-neutral-600 transition-colors hover:border-neutral-300 hover:text-black disabled:opacity-60"
          >
            {loggingOut ? "退出中…" : "退出登录"}
          </button>
        )}
      </div>

      {!user && !loading && (
        <div className="mt-8 rounded-lg border border-neutral-200 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-base font-semibold tracking-tight">
            登录 / 注册
          </h2>
          <p className="mt-1 text-sm text-neutral-500">
            使用手机号获取验证码即可登录，新用户将自动创建账号
          </p>
          <div className="mt-5">
            <SmsLoginForm />
          </div>
        </div>
      )}

      <div className="mt-8">
        {data ? <OrderTabs orders={orders} /> : <TabsListSkeleton />}
      </div>
    </div>
  );
}
