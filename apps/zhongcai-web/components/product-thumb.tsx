import { cn } from "lib/utils";

/** 商品占位渐变（按名称哈希取色，无图时使用）。 */
const PALETTE = [
  "linear-gradient(135deg,#a78bfa,#7c3aed)",
  "linear-gradient(135deg,#fbbf24,#f97316)",
  "linear-gradient(135deg,#34d399,#059669)",
  "linear-gradient(135deg,#38bdf8,#6366f1)",
  "linear-gradient(135deg,#f472b6,#db2777)",
  "linear-gradient(135deg,#fde68a,#f59e0b)",
  "linear-gradient(135deg,#2dd4bf,#0891b2)",
];

function hashOf(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

/** 商品缩略图：优先图片 URL，否则显示渐变 + 名称首字。 */
export function ProductThumb({
  name,
  image,
  className,
  rounded = "rounded-lg",
}: {
  name: string;
  image: string;
  className?: string;
  rounded?: string;
}) {
  if (image) {
    // eslint-disable-next-line @next/next/no-img-element
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={image}
        alt={name}
        loading="lazy"
        className={cn("object-cover", rounded, className)}
      />
    );
  }
  return (
    <span
      aria-hidden
      className={cn(
        "flex flex-none select-none items-center justify-center text-lg font-bold text-white/95",
        rounded,
        className,
      )}
      style={{ backgroundImage: PALETTE[hashOf(name) % PALETTE.length] }}
    >
      {name.charAt(0)}
    </span>
  );
}
