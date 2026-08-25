"use client";

import { ChevronDoubleLeftIcon, ChevronDoubleRightIcon } from "@heroicons/react/24/outline";
import { cn } from "lib/utils";
import { ReactNode } from "react";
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
        "fixed top-24 z-40 flex h-10 w-8 items-center justify-center border bg-white text-neutral-400 shadow-sm transition-colors hover:text-black",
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

      {visible && (
        <>
          {/* 移动端遮罩：点击关闭侧边栏 */}
          <div
            aria-hidden="true"
            onClick={() => setVisible(false)}
            className="fixed inset-0 z-30 bg-neutral-900/20 lg:hidden"
          />
          {/* 侧边栏：固定在导航下方、延伸至视口底部（footer 之外） */}
          <UserSidebarContent />
        </>
      )}

      {!visible && <SidebarReopenButton />}
    </>
  );
}

/**
 * 前台全局外壳：导航 + 全局侧边栏（所有页面共享、可显隐/左右切换）。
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
