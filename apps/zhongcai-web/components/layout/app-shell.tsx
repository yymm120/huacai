"use client";

import { ChevronDoubleLeftIcon, ChevronDoubleRightIcon } from "@heroicons/react/24/outline";
import { cn } from "lib/utils";
import { ReactNode, useEffect, useState } from "react";
import { Footer } from "./footer";
import { Navbar } from "./navbar";
import { SidebarProvider, useSidebar } from "./sidebar-context";
import { UserSidebarContent } from "./user-sidebar";

/** 侧边栏隐藏时的悬浮展开按钮（贴在对应边缘）。 */
function SidebarReopenButton() {
  const { position, setVisible } = useSidebar();
  const isLeft = position === "left";
  return (
    <button
      onClick={() => setVisible(true)}
      aria-label="展开侧边栏"
      title="展开侧边栏"
      className={cn(
        // max-lg:hidden：移动端用导航栏汉堡按钮开关抽屉，避免桌面式悬浮标签常驻
        "fixed top-24 z-40 hidden h-11 w-9 items-center justify-center border bg-white text-neutral-400 shadow-sm transition-colors hover:text-black active:bg-neutral-50 lg:flex",
        isLeft
          ? "left-0 rounded-r-lg border-l-0"
          : "right-0 rounded-l-lg border-r-0",
      )}
    >
      {isLeft ? (
        <ChevronDoubleRightIcon className="h-4 w-4" />
      ) : (
        <ChevronDoubleLeftIcon className="h-4 w-4" />
      )}
    </button>
  );
}

function ShellInner({ children }: { children: ReactNode }) {
  const { visible, position, setVisible } = useSidebar();
  const isLeft = position === "left";

  // 挂载前保持 SSR 首帧状态，避免移动端侧边栏闪烁
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const open = mounted && visible;

  // 移动端抽屉打开时锁定页面滚动
  useEffect(() => {
    if (!open || window.matchMedia("(min-width: 1024px)").matches) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  return (
    <>
      {/* 主内容列：桌面端让出侧边栏宽度；footer 收在主列底部，仅滚到最底可见。
          min-w-0 让 flex 子项可收缩，避免跑马灯等宽内容撑开横向溢出 */}
      <main
        className={cn(
          "relative min-w-0 flex-1",
          visible && (isLeft ? "lg:pl-56" : "lg:pr-56"),
        )}
      >
        <div className="flex min-h-[calc(100vh-64px)] flex-col">
          <div className="flex-1">{children}</div>
          <Footer />
        </div>
      </main>

      {/* 移动端遮罩：始终挂载，用透明度控制显隐（仅 <lg 生效） */}
      <div
        aria-hidden="true"
        onClick={() => setVisible(false)}
        className={cn(
          "fixed inset-0 z-30 bg-neutral-900/20 transition-opacity duration-300 lg:hidden",
          open ? "opacity-100" : "pointer-events-none opacity-0",
        )}
      />

      {/* 侧边栏抽屉：固定在导航下方、延伸至视口底部（footer 之外）。
          移动端由 transform 滑入/滑出，桌面端保持静态 */}
      <UserSidebarContent />

      {mounted && !visible && <SidebarReopenButton />}
    </>
  );
}

/**
 * 前台全局外壳：导航 + 全局侧边栏（所有页面共享、可显隐/左右切换）。
 * 桌面端侧边栏常驻（可收起）；移动端默认收起，作为抽屉滑入。
 * 侧边栏 fixed 固定高度，footer 收于主内容列底部，互不干扰。
 */
export function AppShell({ children }: { children: ReactNode }) {
  return (
    <SidebarProvider>
      {/* pt-16 为 fixed 导航让出高度，footer 才贴到视口底部、不产生底部空白 */}
      <div className="flex min-h-screen flex-col pt-16">
        <Navbar />
        <div className="flex flex-1">
          <ShellInner>{children}</ShellInner>
        </div>
      </div>
    </SidebarProvider>
  );
}
