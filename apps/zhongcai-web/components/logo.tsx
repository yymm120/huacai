import { cn } from "lib/utils";

/** 品牌方块 Logo（nextjs-commerce LogoSquare 风格，用「众」字替代）。 */
export function LogoSquare({ size, className }: { size?: "sm"; className?: string }) {
  return (
    <div
      className={cn(
        "flex flex-none items-center justify-center border border-neutral-200 bg-white",
        size === "sm" ? "h-[30px] w-[30px] rounded-lg" : "h-10 w-10 rounded-xl",
        className,
      )}
    >
      <span
        className={cn(
          "gradient-text font-bold leading-none",
          size === "sm" ? "text-sm" : "text-lg",
        )}
      >
        众
      </span>
    </div>
  );
}
