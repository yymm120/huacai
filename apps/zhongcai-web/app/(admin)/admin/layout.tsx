"use client";

import {
  ChartPieIcon,
  ClipboardDocumentListIcon,
  DocumentTextIcon,
  ShoppingCartIcon,
  UsersIcon,
} from "@heroicons/react/24/outline";
import { useAuth } from "lib/auth-context";
import { cn } from "lib/utils";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ReactNode, useEffect, useState } from "react";

const MENU = [
  { href: "/admin", label: "仪表盘", icon: ChartPieIcon },
  { href: "/admin/plans", label: "计划管理", icon: ClipboardDocumentListIcon },
  { href: "/admin/orders", label: "订单管理", icon: ShoppingCartIcon },
  { href: "/admin/contracts", label: "合同管理", icon: DocumentTextIcon },
  { href: "/admin/users", label: "用户管理", icon: UsersIcon },
];

export default function AdminLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading, logout } = useAuth();
  const isLoginPage = pathname === "/admin/login";
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
    } finally {
      setLoggingOut(false);
      router.replace("/admin/login");
    }
  };

  // 认证守卫：未登录跳登录页；已登录访问登录页则回后台首页
  useEffect(() => {
    if (loading) return;
    if (!user && !isLoginPage) router.replace("/admin/login");
    if (user && isLoginPage) router.replace("/admin");
  }, [loading, user, isLoginPage, router]);

  // 会话恢复中，或未登录访问受保护页时，显示全屏骨架避免闪烁
  if (loading || (!user && !isLoginPage)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-neutral-50">
        <div className="text-sm text-neutral-400">加载中…</div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-neutral-50">
      {/* 侧边栏 */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-56 flex-col border-r border-neutral-200 bg-white md:flex">
        <div className="flex h-16 items-center gap-2 border-b border-neutral-200 px-5">
          <span className="gradient-text flex h-7 w-7 items-center justify-center rounded-lg border border-neutral-200 text-sm font-bold">
            众
          </span>
          <span className="text-sm font-semibold uppercase tracking-widest">
            众采后台
          </span>
        </div>
        <nav className="flex-1 space-y-1 p-3">
          {MENU.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
                  active
                    ? "bg-neutral-100 font-medium text-black"
                    : "text-neutral-600 hover:bg-neutral-50 hover:text-black",
                )}
              >
                <item.icon
                  className={cn(
                    "h-5 w-5",
                    active ? "text-violet-600" : "text-neutral-400",
                  )}
                />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-neutral-200 p-3">
          <Link
            href="/"
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-neutral-500 transition-colors hover:bg-neutral-50 hover:text-black"
          >
            ← 返回前台
          </Link>
        </div>
      </aside>

      {/* 主内容 */}
      <div className="flex flex-1 flex-col md:pl-56">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-neutral-200 bg-white/90 px-6 backdrop-blur-md">
          <span className="text-sm text-neutral-500">众采平台管理后台</span>
          <div className="flex items-center gap-3">
            {user && (
              <>
                <span className="hidden text-sm text-neutral-600 sm:block">
                  {user.phone}
                </span>
                <button
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="rounded-full border border-neutral-200 px-4 py-1.5 text-xs text-neutral-600 transition-colors hover:border-neutral-300 hover:text-black disabled:opacity-60"
                >
                  {loggingOut ? "退出中…" : "退出"}
                </button>
              </>
            )}
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-neutral-200 text-sm text-neutral-700">
              {user?.username?.charAt(0)?.toUpperCase() ?? "管"}
            </div>
          </div>
        </header>
        <main className="flex-1 p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}