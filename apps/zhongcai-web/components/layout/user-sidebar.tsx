"use client";

import {
  ArrowsRightLeftIcon,
  ChevronDoubleLeftIcon,
  ChevronDoubleRightIcon,
  ClockIcon,
  CubeIcon,
  EnvelopeIcon,
  HeartIcon,
  HomeIcon,
  InformationCircleIcon,
  PlusIcon,
  QuestionMarkCircleIcon,
  Squares2X2Icon,
  UserIcon,
} from "@heroicons/react/24/outline";
import { cn } from "lib/utils";
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useSidebar } from "./sidebar-context";

interface Item {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  href?: string;
  count?: number;
  highlight?: boolean;
  placeholder?: boolean;
}

/* 基础选项：所有页面通用。后续可按页面追加不同分组（见 SidebarContent 说明）。 */
const USER_ITEMS: Item[] = [
  { label: "浏览记录", icon: ClockIcon, count: 3, placeholder: true },
  { label: "我的收藏", icon: HeartIcon, count: 12, placeholder: true },
];

const DISCOVER_ITEMS: Item[] = [
  { label: "全部项目", icon: Squares2X2Icon, href: "/projects" },
  {
    label: "发起联采计划",
    icon: PlusIcon,
    href: "/projects/new",
    highlight: true,
  },
];

/* 移动端专属导航（桌面端导航栏已覆盖这些入口） */
const MOBILE_NAV_ITEMS: Item[] = [
  { label: "首页", icon: HomeIcon, href: "/" },
  { label: "产品库", icon: CubeIcon, href: "/products" },
  { label: "个人中心", icon: UserIcon, href: "/me" },
];

const HELP_ITEMS: Item[] = [
  { label: "帮助中心", icon: QuestionMarkCircleIcon, placeholder: true },
  { label: "常见问题", icon: InformationCircleIcon, placeholder: true },
  { label: "联系客服", icon: EnvelopeIcon, placeholder: true },
];

function SidebarSection({
  title,
  items,
  onNavigate,
}: {
  title?: string;
  items: Item[];
  onNavigate?: () => void;
}) {
  return (
    <div className="px-3">
      {title && (
        <h3 className="px-2 pt-4 text-xs font-medium uppercase tracking-widest text-neutral-400">
          {title}
        </h3>
      )}
      <ul className="mt-2 space-y-0.5">
        {items.map((item) => {
          const inner = (
            <>
              <item.icon
                className={cn(
                  "h-[18px] w-[18px] shrink-0",
                  item.highlight ? "text-violet-500" : "text-neutral-400",
                )}
              />
              <span
                className={cn(
                  "flex-1 text-left text-sm",
                  item.highlight
                    ? "font-medium text-violet-600"
                    : "text-neutral-600",
                )}
              >
                {item.label}
              </span>
              {item.count !== undefined && (
                <span className="text-xs text-neutral-300">{item.count}</span>
              )}
            </>
          );
          const className = cn(
            "flex w-full items-center gap-2.5 rounded-lg px-2 py-2 transition-colors",
            item.highlight ? "hover:bg-violet-50" : "hover:bg-neutral-50",
          );
          return (
            <li key={item.label}>
              {item.href ? (
                <Link href={item.href} onClick={onNavigate} className={className}>
                  {inner}
                </Link>
              ) : (
                <button
                  onClick={() =>
                    toast.info(`${item.label}功能开发中`, {
                      description: "接入数据层后即可使用",
                    })
                  }
                  className={className}
                >
                  {inner}
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/**
 * 全局用户侧边栏内容。
 * 基础选项（浏览记录/收藏/帮助）所有页面通用；
 * 后续若需按页面定制，可在此接收 options 参数并按路由追加分组。
 */
export function UserSidebarContent() {
  const { visible, position, switchPosition, setVisible } = useSidebar();

  // 挂载前保持 SSR 首帧：移动端收起、桌面端展开，避免闪烁
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const open = mounted && visible;

  /** 移动端点击导航后自动收起抽屉（桌面端保持常驻） */
  const handleNavigate = () => {
    if (window.matchMedia("(max-width: 1023px)").matches) setVisible(false);
  };

  return (
    <aside
      aria-label="侧边栏菜单"
      className={cn(
        "fixed top-16 bottom-0 z-40 flex w-56 flex-col border-neutral-200 bg-white",
        "transition-transform duration-300 ease-in-out will-change-transform",
        // 移动端抽屉悬浮在内容之上，加阴影营造层级；桌面端常驻无阴影
        "max-lg:shadow-2xl",
        position === "left" ? "left-0 border-r" : "right-0 border-l",
        !mounted
          ? cn("lg:translate-x-0", "max-lg:-translate-x-full")
          : cn(
              open
                ? "translate-x-0"
                : position === "left"
                  ? "-translate-x-full"
                  : "translate-x-full",
            ),
      )}
    >
      {/* 侧边栏头部：位置切换 + 收起 */}
      <div className="flex h-12 shrink-0 items-center justify-between border-b border-neutral-200 px-3">
        <span className="pl-2 text-xs font-medium uppercase tracking-widest text-neutral-400">
          功能
        </span>
        <div className="flex items-center gap-1">
          <button
            onClick={switchPosition}
            aria-label="切换到另一侧"
            title="切换到另一侧"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-neutral-400 transition-colors hover:bg-neutral-50 hover:text-black"
          >
            <ArrowsRightLeftIcon className="h-4 w-4" />
          </button>
          <button
            onClick={() => setVisible(false)}
            aria-label="收起侧边栏"
            title="收起侧边栏"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-neutral-400 transition-colors hover:bg-neutral-50 hover:text-black"
          >
            {position === "left" ? (
              <ChevronDoubleLeftIcon className="h-4 w-4" />
            ) : (
              <ChevronDoubleRightIcon className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto py-2">
        {/* 移动端导航入口（桌面端导航栏已覆盖） */}
        <div className="md:hidden">
          <SidebarSection title="导航" items={MOBILE_NAV_ITEMS} onNavigate={handleNavigate} />
        </div>
        <SidebarSection title="我的" items={USER_ITEMS} />
        <SidebarSection title="发现" items={DISCOVER_ITEMS} onNavigate={handleNavigate} />
      </div>

      <div className="shrink-0 border-t border-neutral-200 py-3 max-lg:pb-[max(env(safe-area-inset-bottom),0.75rem)]">
        <SidebarSection title="帮助" items={HELP_ITEMS} />
        <p className="px-5 pt-2 text-[11px] text-neutral-300">
          众采平台 v0.1 · 价格锁定
        </p>
      </div>
    </aside>
  );
}
