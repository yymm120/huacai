"use client";

import { XMarkIcon } from "@heroicons/react/24/outline";
import { LogoSquare } from "components/logo";
import { useAuth } from "lib/auth-context";
import { cn } from "lib/utils";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSidebar } from "./sidebar-context";

const NAV_LINKS = [
  { href: "/", label: "首页" },
  { href: "/projects", label: "项目列表" },
  { href: "/products", label: "产品库" },
];

/** 移动端汉堡按钮：打开/收起侧边栏抽屉 */
function SidebarToggle() {
  const { visible, toggleVisible } = useSidebar();
  return (
    <button
      onClick={toggleVisible}
      aria-label={visible ? "收起侧边栏" : "打开侧边栏"}
      aria-expanded={visible}
      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-neutral-200 text-black transition-colors md:hidden"
    >
      {visible ? (
        <XMarkIcon className="h-5 w-5" />
      ) : (
        <svg
          viewBox="0 0 24 24"
          className="h-4"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.5}
        >
          <path
            strokeLinecap="round"
            d="M3.75 6.75h16.5M3.75 12h16.5M3.75 17.25h16.5"
          />
        </svg>
      )}
    </button>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const { user } = useAuth();

  return (
    <nav className="fixed inset-x-0 top-0 z-50 h-16 border-b border-neutral-200 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-full w-full max-w-7xl items-center justify-between gap-6 px-4 sm:px-6">
        <div className="flex shrink-0 items-center gap-3 md:hidden">
          <SidebarToggle />
          <Link href="/" aria-label="首页" className="flex items-center">
            <LogoSquare />
          </Link>
        </div>

        <div className="flex w-full items-center justify-between md:w-1/3 md:justify-start">
          <Link href="/" className="mr-2 hidden items-center md:flex lg:mr-6">
            <LogoSquare />
            <span className="ml-2 flex-none text-sm font-medium uppercase tracking-widest lg:block">
              众采平台
            </span>
          </Link>
          <ul className="hidden items-center gap-6 text-sm md:flex md:items-center">
            {NAV_LINKS.map((link) => {
              const active = pathname === link.href;
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className={cn(
                      "underline-offset-4 transition-colors hover:text-black hover:underline",
                      active ? "font-semibold text-black" : "text-neutral-500",
                    )}
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="flex shrink-0 items-center justify-end gap-3 md:w-1/3">
          <Link
            href="/projects/new"
            className="gradient-bg hidden shrink-0 whitespace-nowrap rounded-full px-5 py-2 text-sm font-medium text-white transition-all hover:opacity-90 active:scale-[0.97] sm:block"
          >
            发起计划
          </Link>
          {user ? (
            <Link
              href="/me"
              aria-label="个人中心"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-neutral-200 bg-white text-sm font-medium text-neutral-700 transition-colors hover:border-neutral-400 hover:text-black"
            >
              {user.username?.charAt(0)?.toUpperCase() ?? "我"}
            </Link>
          ) : (
            <Link
              href="/me"
              className="shrink-0 whitespace-nowrap rounded-full border border-neutral-200 px-5 py-2 text-sm font-medium text-neutral-700 transition-colors hover:border-neutral-400 hover:text-black"
            >
              登录
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
