import { cn } from "lib/utils";

const dot = "mx-[1px] inline-block h-1 w-1 animate-blink rounded-md";

/** 加载点动画（nextjs-commerce LoadingDots）。 */
export default function LoadingDots({ className }: { className: string }) {
  return (
    <span className="mx-2 inline-flex items-center">
      <span className={cn(dot, className)} />
      <span className={cn(dot, "animation-delay-[200ms]", className)} />
      <span className={cn(dot, "animation-delay-[400ms]", className)} />
    </span>
  );
}
