import { cn, formatMoneyShort } from "lib/utils";

/** 卡片悬浮 Label（nextjs-commerce 风格：圆角胶囊 + 标题 + 金额徽标）。 */
export function Label({
  title,
  amountCents,
  position = "bottom",
}: {
  title: string;
  amountCents: number;
  position?: "bottom" | "center";
}) {
  return (
    <div
      className={cn(
        "absolute bottom-0 left-0 flex w-full px-4 pb-4 @container/label",
        position === "center" && "lg:px-20 lg:pb-[35%]",
      )}
    >
      <div className="flex items-center rounded-full border border-white/60 bg-white/80 p-1 text-xs font-semibold text-neutral-900 shadow-lg shadow-neutral-900/5 backdrop-blur-md">
        <h3 className="mr-4 line-clamp-2 grow pl-2 leading-tight tracking-tight">
          {title}
        </h3>
        <span className="gradient-bg flex-none rounded-full px-2.5 py-1.5 text-xs font-semibold text-white">
          ¥{formatMoneyShort(amountCents)}
        </span>
      </div>
    </div>
  );
}
