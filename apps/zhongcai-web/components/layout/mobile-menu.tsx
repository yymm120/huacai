"use client";

import { Dialog, Transition } from "@headlessui/react";
import { XMarkIcon } from "@heroicons/react/24/outline";
import { usePathname, useSearchParams } from "next/navigation";
import { Fragment, useEffect, useState } from "react";

const LINKS = [
  { href: "/", label: "首页" },
  { href: "/projects", label: "项目列表" },
  { href: "/products", label: "产品库" },
  { href: "/me", label: "个人中心" },
];

export default function MobileMenu() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    setIsOpen(false);
  }, [pathname, searchParams]);

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        aria-label="打开菜单"
        className="flex h-11 w-11 items-center justify-center rounded-md border border-neutral-200 text-black transition-colors md:hidden"
      >
        <svg viewBox="0 0 24 24" className="h-4" fill="none" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" d="M3.75 6.75h16.5M3.75 12h16.5M3.75 17.25h16.5" />
        </svg>
      </button>
      <Transition show={isOpen}>
        <Dialog onClose={() => setIsOpen(false)} className="relative z-50">
          <Transition.Child
            as={Fragment}
            enter="transition-all ease-in-out duration-300"
            enterFrom="opacity-0 backdrop-blur-none"
            enterTo="opacity-100 backdrop-blur-[.5px]"
            leave="transition-all ease-in-out duration-200"
            leaveFrom="opacity-100 backdrop-blur-[.5px]"
            leaveTo="opacity-0 backdrop-blur-none"
          >
            <div className="fixed inset-0 bg-black/30" aria-hidden="true" />
          </Transition.Child>
          <Transition.Child
            as={Fragment}
            enter="transition-all ease-in-out duration-300"
            enterFrom="translate-x-[-100%]"
            enterTo="translate-x-0"
            leave="transition-all ease-in-out duration-200"
            leaveFrom="translate-x-0"
            leaveTo="translate-x-[-100%]"
          >
            <Dialog.Panel className="fixed bottom-0 left-0 top-0 flex h-full w-full flex-col bg-white pb-6">
              <div className="p-4">
                <button
                  className="mb-4 flex h-11 w-11 items-center justify-center rounded-md border border-neutral-200 text-black transition-colors"
                  onClick={() => setIsOpen(false)}
                  aria-label="关闭菜单"
                >
                  <XMarkIcon className="h-6" />
                </button>
                <ul className="flex w-full flex-col">
                  {LINKS.map((item) => (
                    <li
                      className="border-b border-neutral-100 py-3 text-xl text-black transition-colors hover:text-neutral-500"
                      key={item.href}
                    >
                      <a href={item.href} onClick={() => setIsOpen(false)}>
                        {item.label}
                      </a>
                    </li>
                  ))}
                </ul>
                <a
                  href="/projects/new"
                  onClick={() => setIsOpen(false)}
                  className="gradient-bg mt-6 flex w-full items-center justify-center rounded-lg p-4 text-sm font-medium text-white transition-opacity hover:opacity-90"
                >
                  发起联采计划
                </a>
              </div>
            </Dialog.Panel>
          </Transition.Child>
        </Dialog>
      </Transition>
    </>
  );
}
