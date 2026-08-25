import { ReadonlyURLSearchParams } from "next/navigation";

export const baseUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000";

export const createUrl = (
  pathname: string,
  params: URLSearchParams | ReadonlyURLSearchParams,
) => {
  const paramsString = params.toString();
  const queryString = `${paramsString.length ? "?" : ""}${paramsString}`;

  return `${pathname}${queryString}`;
};

/** 拼接 className，过滤假值（clsx 的轻量替代，避免额外依赖）。 */
export function cn(
  ...classes: Array<string | false | null | undefined>
): string {
  return classes.filter(Boolean).join(" ");
}

export interface Range {
  min: number;
  max?: number;
}

/** 解析「10-30」「<10」「≥300」「不限」为数值区间；无法解析返回 null。 */
export function parseRange(label: string): Range | null {
  // 仅去除单位/空白，保留 ≥ > < 前缀用于区间判断
  const s = label.replace(/[%元\s]/g, "").trim();
  if (!s || s === "不限") return null;
  if (s.startsWith("≥")) return { min: Number(s.slice(1)) };
  if (s.startsWith("<")) return { min: -Infinity, max: Number(s.slice(1)) };
  if (s.startsWith(">")) return { min: Number(s.slice(1)) };
  const m = s.match(/^(\d+(?:\.\d+)?)[-~](\d+(?:\.\d+)?)$/);
  if (m) return { min: Number(m[1]), max: Number(m[2]) };
  return null;
}

/** 判断 value 是否落在区间内。 */
export function inRange(value: number, range: Range | null): boolean {
  if (!range) return true;
  if (range.max !== undefined && value >= range.max) return false;
  if (value < range.min) return false;
  return true;
}

/** 格式化金额（分 → 元，保留两位小数，千分位）。 */
export function formatMoney(cents: number): string {
  return (cents / 100).toLocaleString("zh-CN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

/** 格式化金额（分 → 元，整数去小数位，千分位）。 */
export function formatMoneyShort(cents: number): string {
  return Math.round(cents / 100).toLocaleString("zh-CN");
}

/** 格式化募集进度百分比。 */
export function formatPercent(raised: number, goal: number): number {
  if (goal <= 0) return 0;
  return Math.min(100, Math.round((raised / goal) * 100));
}

/* ---------- 共享 UI 样式（shadcn 极简白 + 炫彩渐变） ---------- */

/** 主要按钮：炫彩渐变胶囊。 */
export const btnPrimary =
  "gradient-bg flex w-full items-center justify-center gap-2 rounded-lg p-3 text-sm font-medium text-white transition-all hover:opacity-90 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 disabled:active:scale-100";

/** 次要按钮：白底描边。 */
export const btnSecondary =
  "flex items-center justify-center gap-2 rounded-lg border border-neutral-200 bg-white px-4 py-2 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-50 hover:text-black active:scale-[0.98]";

/** 小型按钮（表格操作列）。 */
export const btnGhost =
  "rounded-lg border border-neutral-200 px-3 py-1 text-xs text-neutral-600 transition-colors hover:border-neutral-300 hover:text-black";

/** 输入框（shadcn 风格，聚焦边框极浅）。 */
export const inputClass =
  "w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 transition-colors placeholder:text-neutral-400 focus:border-neutral-300";

/** 金额胶囊（炫彩渐变圆角徽标）。 */
export const pricePill =
  "gradient-bg flex-none rounded-full px-2.5 py-1 text-xs font-semibold text-white";
