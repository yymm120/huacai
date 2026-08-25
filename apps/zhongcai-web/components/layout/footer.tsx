import { LogoSquare } from "components/logo";

/** 极简单行页脚：高度最小化，仅页面最底部可见。 */
export function Footer() {
  return (
    <footer className="border-t border-neutral-200 bg-white">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <a href="/" className="flex items-center gap-2 text-neutral-900">
          <LogoSquare size="sm" />
          <span className="text-sm font-medium tracking-wide">
            <span className="gradient-text">众采</span>平台
          </span>
        </a>
        <div className="flex items-center gap-4 text-xs text-neutral-400">
          <a
            href="#"
            className="underline-offset-4 transition-colors hover:text-neutral-700 hover:underline"
          >
            帮助中心
          </a>
          <a
            href="#"
            className="underline-offset-4 transition-colors hover:text-neutral-700 hover:underline"
          >
            退款规则
          </a>
          <span className="hidden sm:inline">
            © {new Date().getFullYear()} 众采平台
          </span>
        </div>
      </div>
    </footer>
  );
}
