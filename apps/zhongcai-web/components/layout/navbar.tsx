"use client";

import { LogoSquare } from "components/logo";
import { cn } from "lib/utils";
import Link from "next/link";
import { usePathname } from "next/navigation";
import MobileMenu from "./mobile-menu";

const NAV_LINKS = [
  { href: "/", label: "首页" },
  { href: "/projects", label: "项目列表" },
  { href: "/products", label: "产品库" },
];

export function Navbar() {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 top-0 z-50 h-16 border-b border-neutral-200 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-full w-full max-w-7xl items-center justify-between gap-6 px-4 sm:px-6">
        <div className="block flex-none md:hidden">
          <MobileMenu />
        </div>

        <div className="flex w-full items-center justify-between md:w-1/3 md:justify-start">
          <Link href="/" className="mr-2 flex w-full items-center justify-center md:w-auto lg:mr-6">
            <LogoSquare />
            <span className="ml-2 flex-none text-sm font-medium uppercase tracking-widest md:hidden lg:block">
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
          <Link
            href="/me"
            aria-label="个人中心"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-neutral-200 bg-white text-sm font-medium text-neutral-700 transition-colors hover:border-neutral-400 hover:text-black"
          >
            我
          </Link>
        </div>
      </div>
    </nav>
  );
}
