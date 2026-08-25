"use client";

import {
  ArrowDownIcon,
  ArrowUpIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  FunnelIcon,
  StarIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import { ProcurementModal } from "components/procurement-modal";
import { ProductThumb } from "components/product-thumb";
import { Sparkline } from "components/sparkline";
import { ProductRow, SupplierQuote, TableColumn } from "lib/types";
import { cn } from "lib/utils";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";

/* ---------------- 工具组件 ---------------- */

/** 缩略图悬浮放大：fixed 浮层大图（不受表格 overflow 裁剪影响）。 */
function ThumbZoom({ name, image }: { name: string; image: string }) {
  const [pos, setPos] = useState<{ left: number; top: number } | null>(null);
  const ref = useRef<HTMLSpanElement>(null);
  const W = 168;
  const H = 126; // 4:3
  const show = () => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    let left = r.right + 12;
    if (left + W > window.innerWidth - 8) left = r.left - W - 12;
    let top = r.top + r.height / 2 - H / 2;
    top = Math.max(8, Math.min(top, window.innerHeight - H - 8));
    setPos({ left, top });
  };
  return (
    <span
      ref={ref}
      onMouseEnter={show}
      onMouseLeave={() => setPos(null)}
      className="relative inline-flex cursor-zoom-in"
    >
      <ProductThumb name={name} image={image} className="h-11 w-11 text-base" />
      {pos && (
        <span
          className="pointer-events-none fixed z-50 overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-xl"
          style={{ left: pos.left, top: pos.top, width: W }}
        >
          <ProductThumb
            name={name}
            image={image}
            className="h-[126px] w-full text-3xl"
            rounded="rounded-none"
          />
          <span className="block truncate px-2 py-1.5 text-xs text-neutral-600">
            {name}
          </span>
        </span>
      )}
    </span>
  );
}

/** 资料链接：值为文件 URL 时渲染 📄 打开按钮。 */
function DocLink({ url, label }: { url: string; label?: string }) {
  if (!url) return null;
  const name = label || url.split(/[/\\]/).pop() || "查看";
  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      title="打开资料"
      className="inline-flex items-center gap-1 rounded-md border border-neutral-200 bg-white px-1.5 py-0.5 text-xs text-neutral-600 transition-colors hover:border-violet-300 hover:text-violet-600"
    >
      📄
      <span className="max-w-24 truncate">{name}</span>
    </a>
  );
}

const fmt = (n: number) => (Number.isFinite(n) ? n.toLocaleString("zh-CN") : "—");

/** 参考价计算方式说明浮层（列头问号，悬浮/点击显示）。 */
function PriceInfoPopover({
  medianCount,
  weightedCount,
  left,
  top,
  innerRef,
  onMouseLeave,
}: {
  medianCount: number;
  weightedCount: number;
  left: number;
  top: number;
  innerRef: (el: HTMLDivElement | null) => void;
  onMouseLeave: () => void;
}) {
  return (
    <div
      ref={innerRef}
      onMouseLeave={onMouseLeave}
      className="fixed z-50 w-[320px] overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-xl"
      style={{ left, top }}
    >
      <div className="border-b border-neutral-100 bg-neutral-50/70 px-4 py-2.5 text-xs font-semibold text-neutral-600">
        参考价计算方式
      </div>
      <div className="space-y-2.5 px-4 py-3">
        <div className="rounded-lg border border-neutral-100 bg-neutral-50/60 px-3 py-2">
          <p className="flex items-center justify-between text-sm font-medium text-neutral-800">
            <span>中位数价格法</span>
            {medianCount > 0 && (
              <span className="gradient-bg rounded-full px-1.5 py-px text-[10px] font-semibold text-white">
                当前 {medianCount} 项
              </span>
            )}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-neutral-500">
            起步期（无成交数据）使用：取全部供应商报价的中位数，屏蔽乱填高价干扰。
          </p>
        </div>
        <div className="rounded-lg border border-neutral-100 bg-neutral-50/60 px-3 py-2">
          <p className="flex items-center justify-between text-sm font-medium text-neutral-800">
            <span>销量加权平均价</span>
            {weightedCount > 0 && (
              <span className="gradient-bg rounded-full px-1.5 py-px text-[10px] font-semibold text-white">
                当前 {weightedCount} 项
              </span>
            )}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-neutral-500">
            成长期（有成交数据）使用：按各供应商销量加权平均，反映真实市场价值。
          </p>
        </div>
      </div>
      <p className="border-t border-neutral-100 bg-neutral-50/50 px-4 py-2 text-[11px] text-neutral-400">
        系统按各 SPU 是否有成交数据自动选择，主表参考价为计算结果。
      </p>
    </div>
  );
}

/** 主表详情弹层：行旁菜单式浮层，展示主表外的次要字段。 */
function DetailPopover({
  p,
  left,
  top,
  width,
  closing,
  innerRef,
  onClose,
  onMouseEnter,
  onMouseLeave,
}: {
  p: ProductRow;
  left: number;
  top: number;
  width: number;
  closing?: boolean;
  innerRef: (el: HTMLDivElement | null) => void;
  onClose: () => void;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
}) {
  const rows: [string, ReactNode][] = [
    ["所属领域", p.category || "—"],
    ["平台认证", p.tag || "—"],
    ["规格型号", p.spec || "—"],
    ["常用单位", p.unit || "—"],
    ["交期", p.leadTime || "—"],
    ["采购热度", `${fmt(p.inquiries)} 次`],
  ];
  return (
    <div
      ref={innerRef}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className={cn(
        "fixed z-50 overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-xl",
        closing
          ? "translate-y-1 opacity-0 transition-all duration-[1500ms] ease-out"
          : "translate-y-0 opacity-100 transition-none",
      )}
      style={{ left, top, width }}
    >
      <div className="flex items-start justify-between gap-3 border-b border-neutral-100 bg-neutral-50/70 px-4 py-3">
        <div className="min-w-0">
          <p className="text-sm font-semibold leading-snug text-neutral-800">
            {p.name}
          </p>
          <p className="mt-0.5 text-xs text-neutral-400">产品详情</p>
        </div>
        <button
          onClick={onClose}
          className="flex h-6 w-6 flex-none items-center justify-center rounded-full text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-black"
          aria-label="关闭详情"
        >
          <XMarkIcon className="h-4 w-4" />
        </button>
      </div>

      <div className="px-4 py-3">
        <dl className="space-y-2">
          {rows.map(([label, value]) => (
            <div key={label} className="flex items-start justify-between gap-4 text-sm">
              <dt className="shrink-0 text-neutral-400">{label}</dt>
              <dd className="min-w-0 truncate text-right text-neutral-700">{value}</dd>
            </div>
          ))}
        </dl>

        {p.trend.length > 1 && (
          <div className="mt-3 flex items-center justify-between gap-4 border-t border-neutral-100 pt-3">
            <span className="shrink-0 text-sm text-neutral-400">30天采购趋势</span>
            <Sparkline data={p.trend} />
          </div>
        )}
      </div>

      <p className="border-t border-neutral-100 bg-neutral-50/50 px-4 py-2 text-[11px] text-neutral-400">
        数据为平台预估，实际以供应商报价为准
      </p>
    </div>
  );
}

/** 明细行详情弹层：展示供应商的认证/发货地/供应能力/资料等次要字段。 */
function SupplierDetailPopover({
  p,
  q,
  left,
  top,
  closing,
  innerRef,
  onClose,
  onMouseEnter,
  onMouseLeave,
}: {
  p: ProductRow;
  q: SupplierQuote;
  left: number;
  top: number;
  closing?: boolean;
  innerRef: (el: HTMLDivElement | null) => void;
  onClose: () => void;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
}) {
  const rows: [string, ReactNode][] = [
    ["认证资质", q.cert || "—"],
    ["发货地", q.region || "—"],
    ["供应能力", q.capacity || "—"],
    ["起订量", `${fmt(q.moq)} ${q.unit || ""}`.trim() || "—"],
  ];
  return (
    <div
      ref={innerRef}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className={cn(
        "fixed z-50 overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-xl",
        closing
          ? "translate-y-1 opacity-0 transition-all duration-[1500ms] ease-out"
          : "translate-y-0 opacity-100 transition-none",
      )}
      style={{ left, top, width: 280 }}
    >
      <div className="flex items-start justify-between gap-3 border-b border-neutral-100 bg-neutral-50/70 px-4 py-3">
        <div className="min-w-0">
          <p className="text-sm font-semibold leading-snug text-neutral-800">
            {q.supplier}
          </p>
          <p className="mt-0.5 truncate text-xs text-neutral-400">
            {q.brand || ""}
            {q.brand && q.model ? " · " : ""}
            {q.model}
          </p>
        </div>
        <button
          onClick={onClose}
          className="flex h-6 w-6 flex-none items-center justify-center rounded-full text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-black"
          aria-label="关闭详情"
        >
          <XMarkIcon className="h-4 w-4" />
        </button>
      </div>

      <div className="px-4 py-3">
        <dl className="space-y-2">
          {rows.map(([label, value]) => (
            <div key={label} className="flex items-start justify-between gap-4 text-sm">
              <dt className="shrink-0 text-neutral-400">{label}</dt>
              <dd className="min-w-0 text-right text-neutral-700">{value}</dd>
            </div>
          ))}
        </dl>

        {(p.materialUrl || q.docUrl) && (
          <div className="mt-3 flex flex-wrap items-center justify-end gap-1.5 border-t border-neutral-100 pt-3">
            <DocLink url={p.materialUrl} label="产品资料" />
            <DocLink url={q.docUrl} label="供应商资料" />
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------------- 展开的供应商明细表 ---------------- */

const SUPPLIER_COLUMNS: [string, "left" | "center" | "right", string][] = [
  ["图片", "center", "w-14"],
  ["品牌", "left", ""],
  ["型号", "left", ""],
  ["供应商", "left", ""],
  ["单价", "right", "whitespace-nowrap"],
  ["起订量", "right", "whitespace-nowrap"],
  ["交期", "center", "whitespace-nowrap"],
  ["操作", "center", "whitespace-nowrap"],
];

/** 供应商报价展开明细：精简列，认证/发货地/供应能力/资料移入行内「详情」浮层。 */
function SupplierDetail({
  p,
  quotes,
  modelFilter,
  onModelFilter,
  favs,
  onFav,
  onProcure,
}: {
  p: ProductRow;
  quotes: SupplierQuote[];
  modelFilter: string;
  onModelFilter: (model: string) => void;
  favs: Set<string>;
  onFav: (supplier: string) => void;
  onProcure: (q: SupplierQuote) => void;
}) {
  const [suppDetail, setSuppDetail] = useState<{
    q: SupplierQuote;
    left: number;
    top: number;
    closing?: boolean;
  } | null>(null);
  const suppTimer = useRef<number | null>(null);
  const popRef = useRef<HTMLDivElement | null>(null);
  const btnRef = useRef<HTMLAnchorElement | null>(null);

  // 点击浮层外部关闭：先进入渐隐，1.5s 后彻底移除
  const closeSuppDetail = () => {
    setSuppDetail((prev) => (prev && !prev.closing ? { ...prev, closing: true } : prev));
    if (suppTimer.current) return;
    suppTimer.current = window.setTimeout(() => {
      setSuppDetail(null);
      suppTimer.current = null;
    }, 1500);
  };

  // 鼠标重新移入浮层时取消渐隐（从按钮移到浮层的过程不关闭）
  const cancelCloseSuppDetail = () => {
    if (suppTimer.current) {
      clearTimeout(suppTimer.current);
      suppTimer.current = null;
    }
    setSuppDetail((prev) => (prev && prev.closing ? { ...prev, closing: false } : prev));
  };

  useEffect(() => {
    if (!suppDetail) return;
    const h = (e: MouseEvent) => {
      const t = e.target as Node;
      if (popRef.current?.contains(t)) return;
      if (btnRef.current?.contains(t)) return;
      closeSuppDetail();
    };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [suppDetail]);

  const openDetail = (q: SupplierQuote, el: HTMLAnchorElement) => {
    if (suppTimer.current) {
      clearTimeout(suppTimer.current);
      suppTimer.current = null;
    }
    btnRef.current = el;
    const r = el.getBoundingClientRect();
    const W = 280;
    const H = 320;
    let left = r.right + 8;
    if (left + W > window.innerWidth - 8) left = r.left - W - 8;
    let top = r.top;
    if (top + H > window.innerHeight - 8) top = Math.max(8, window.innerHeight - H - 8);
    setSuppDetail({ q, left, top });
  };

  return (
    <div className="px-3 py-4 sm:px-4">
      <div className="mb-3 flex items-center gap-2 text-sm font-medium">
        供应商报价
        <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-xs font-normal text-neutral-500">
          {quotes.length} 家
        </span>
        {modelFilter && (
          <button
            onClick={() => onModelFilter("")}
            className="ml-1 inline-flex items-center gap-1 rounded border border-neutral-200 px-1.5 py-0.5 text-xs text-neutral-500 transition-colors hover:border-violet-300 hover:text-violet-600"
          >
            型号：{modelFilter}
            <XMarkIcon className="h-3 w-3" />
          </button>
        )}
      </div>
      <div className="overflow-hidden rounded-lg border border-neutral-200">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-neutral-200 bg-neutral-50 text-xs text-neutral-500">
              {SUPPLIER_COLUMNS.map(([label, align, extra]) => (
                <th
                  key={label}
                  className={cn(
                    "px-2.5 py-2 font-medium",
                    align === "right" && "text-right",
                    align === "center" && "text-center",
                    extra,
                  )}
                >
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {quotes.map((q, i) => (
              <tr
                key={`${q.supplier}-${i}`}
                className="border-b border-neutral-100 align-top transition-colors last:border-0 hover:bg-neutral-50/70"
              >
                <td className="px-2.5 py-2.5">
                  <div className="relative flex justify-center">
                    <ThumbZoom name={q.brand || p.name} image={q.image} />
                    {i === 0 && (
                      <span className="gradient-bg absolute left-0 top-0 z-10 rounded-tl-md rounded-br-md px-1.5 py-px text-[10px] font-semibold text-white">
                        首选
                      </span>
                    )}
                  </div>
                </td>
                <td className="whitespace-nowrap px-2.5 py-2.5 text-neutral-600">
                  {q.brand || "—"}
                </td>
                <td className="px-2.5 py-2.5 text-neutral-600">
                  {q.model || "—"}
                </td>
                <td className="whitespace-nowrap px-2.5 py-2.5 font-medium text-neutral-800">
                  {q.supplier}
                </td>
                <td className="whitespace-nowrap px-2.5 py-2.5 text-right">
                  <span className="gradient-text font-bold">¥{fmt(q.price)}</span>
                  <span className="text-xs text-neutral-400"> / {q.unit || "—"}</span>
                </td>
                <td className="whitespace-nowrap px-2.5 py-2.5 text-right tabular-nums text-neutral-700">
                  {fmt(q.moq)}
                </td>
                <td className="whitespace-nowrap px-2.5 py-2.5 text-center text-neutral-600">
                  {q.leadTime}
                </td>
                <td className="whitespace-nowrap px-2.5 py-2.5">
                  <div className="flex flex-col items-center gap-1.5">
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => onProcure(q)}
                        className="gradient-bg rounded-lg px-2.5 py-1.5 text-xs font-medium text-white transition-all hover:opacity-90 active:scale-[0.97]"
                      >
                        发起采购
                      </button>
                      <button
                        onClick={() => onFav(q.supplier)}
                        title={favs.has(`${p.name}|${q.supplier}`) ? "取消收藏" : "加入收藏"}
                        className={cn(
                          "flex h-8 w-8 items-center justify-center rounded-lg border transition-colors",
                          favs.has(`${p.name}|${q.supplier}`)
                            ? "border-amber-200 bg-amber-50"
                            : "border-neutral-200 hover:border-amber-300",
                        )}
                      >
                        <StarIcon
                          className={cn(
                            "h-4 w-4",
                            favs.has(`${p.name}|${q.supplier}`)
                              ? "fill-amber-400 text-amber-400"
                              : "text-neutral-300",
                          )}
                        />
                      </button>
                    </div>
                    <a
                      href="#"
                      onMouseEnter={(e) => {
                        e.stopPropagation();
                        openDetail(q, e.currentTarget);
                      }}
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        openDetail(q, e.currentTarget);
                      }}
                      onMouseLeave={() => {
                        if (suppDetail) closeSuppDetail();
                      }}
                      className="text-xs font-medium text-violet-500 underline-offset-2 transition-colors hover:text-violet-700 hover:underline"
                    >
                      详情
                    </a>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {suppDetail && (
        <SupplierDetailPopover
          p={p}
          q={suppDetail.q}
          left={suppDetail.left}
          top={suppDetail.top}
          closing={suppDetail.closing}
          innerRef={(el) => {
            popRef.current = el;
          }}
          onClose={closeSuppDetail}
          onMouseEnter={cancelCloseSuppDetail}
          onMouseLeave={closeSuppDetail}
        />
      )}
    </div>
  );
}

/* ---------------- 分页 ---------------- */

function Pages({
  total,
  current,
  onPage,
}: {
  total: number;
  current: number;
  onPage: (p: number) => void;
}) {
  const items: (number | "...")[] = [];
  if (total <= 7) {
    for (let i = 1; i <= total; i++) items.push(i);
  } else {
    items.push(1);
    if (current > 3) items.push("...");
    for (let i = Math.max(2, current - 1); i <= Math.min(total - 1, current + 1); i++)
      items.push(i);
    if (current < total - 2) items.push("...");
    items.push(total);
  }
  return (
    <div className="flex flex-wrap items-center justify-end gap-1">
      <button
        onClick={() => onPage(current - 1)}
        disabled={current <= 1}
        className="flex h-8 w-8 items-center justify-center rounded-md border border-neutral-200 text-neutral-500 transition-colors hover:border-neutral-300 hover:text-black disabled:opacity-30"
        aria-label="上一页"
      >
        <ChevronLeftIcon className="h-4 w-4" />
      </button>
      {items.map((it, i) =>
        it === "..." ? (
          <span key={`e${i}`} className="px-1 text-neutral-400">
            …
          </span>
        ) : (
          <button
            key={it}
            onClick={() => onPage(it)}
            className={cn(
              "h-8 min-w-8 rounded-md border px-2 text-sm transition-colors",
              it === current
                ? "gradient-bg border-transparent font-medium text-white"
                : "border-neutral-200 text-neutral-600 hover:border-neutral-300 hover:text-black",
            )}
          >
            {it}
          </button>
        ),
      )}
      <button
        onClick={() => onPage(current + 1)}
        disabled={current >= total}
        className="flex h-8 w-8 items-center justify-center rounded-md border border-neutral-200 text-neutral-500 transition-colors hover:border-neutral-300 hover:text-black disabled:opacity-30"
        aria-label="下一页"
      >
        <ChevronRightIcon className="h-4 w-4" />
      </button>
    </div>
  );
}

/* ---------------- 主表 ---------------- */

/** 采购产品主表：SPU 关键列 + 规格值点击筛选 + 供应商报价展开 + 详情弹层。 */
export function ProductsTable({
  columns,
  products,
  pageSize,
  dataNote,
}: {
  columns: TableColumn[];
  products: ProductRow[];
  pageSize: number;
  dataNote: string;
}) {
  const [sort, setSort] = useState<{ key: string; dir: "asc" | "desc" } | null>(null);
  const [page, setPage] = useState(1);
  // 默认收起供应商明细（点击「查看供应商」或规格型号后展开）；
  // 同一时刻只允许一个 SPU 展开，展开其他 SPU 时自动收起当前
  const [expanded, setExpanded] = useState<string | null>(null);
  // 明细级筛选：规格型号作用于本 SPU 的明细（key 为 SPU 名，value 为规格文本）
  const [modelFilter, setModelFilter] = useState<Record<string, string>>({});
  // 收藏（key：SPU名|供应商）
  const [favs, setFavs] = useState<Set<string>>(new Set());
  const [detail, setDetail] = useState<{
    name: string;
    left: number;
    top: number;
    closing?: boolean;
  } | null>(null);
  const [priceInfo, setPriceInfo] = useState<{ left: number; top: number } | null>(
    null,
  );
  // 发起采购：选择直接采购 / 联合采购并收集需求
  const [procure, setProcure] = useState<{ p: ProductRow; q: SupplierQuote } | null>(
    null,
  );
  const detailTimer = useRef<number | null>(null);
  const popRef = useRef<HTMLDivElement | null>(null);
  const btnRef = useRef<HTMLElement | null>(null);
  const priceInfoRef = useRef<HTMLDivElement | null>(null);
  const priceInfoBtnRef = useRef<HTMLButtonElement | null>(null);
  const POP_W = 300;
  const POP_H = 420;

  const sorted = useMemo(() => {
    if (!sort) return products;
    const { key, dir } = sort;
    const val = (p: ProductRow): number => {
      if (key === "unitPrice") return p.unitPrice;
      return 0;
    };
    return [...products].sort((a, b) =>
      dir === "asc" ? val(a) - val(b) : val(b) - val(a),
    );
  }, [products, sort]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const rows = sorted.slice((page - 1) * pageSize, page * pageSize);

  useEffect(() => setPage(1), [products, sort]);

  // 参考价算法分布（列头问号浮层统计用）
  const medianCount = sorted.filter((p) => p.priceMode === "median").length;
  const weightedCount = sorted.filter((p) => p.priceMode === "weighted").length;

  // 明细行报价：受型号筛选影响
  const quotesOf = (p: ProductRow) => {
    const m = modelFilter[p.name];
    return m ? p.suppliers.filter((q) => q.model === m) : p.suppliers;
  };

  const toggleFav = (spu: string, supplier: string) =>
    setFavs((prev) => {
      const next = new Set(prev);
      const key = `${spu}|${supplier}`;
      if (next.has(key)) {
        next.delete(key);
        toast("已取消收藏", { description: supplier });
      } else {
        next.add(key);
        toast("已加入收藏", { description: supplier });
      }
      return next;
    });

  // 主表详情关闭：先进入渐隐，1.5s 后彻底移除（增加交互体感）
  const closeDetail = () => {
    setDetail((prev) => (prev && !prev.closing ? { ...prev, closing: true } : prev));
    if (detailTimer.current) return;
    detailTimer.current = window.setTimeout(() => {
      setDetail(null);
      detailTimer.current = null;
    }, 1500);
  };

  // 鼠标重新移入详情浮层时取消渐隐（从详情按钮移到浮层的过程不关闭）
  const cancelCloseDetail = () => {
    if (detailTimer.current) {
      clearTimeout(detailTimer.current);
      detailTimer.current = null;
    }
    setDetail((prev) => (prev && prev.closing ? { ...prev, closing: false } : prev));
  };

  // 点击浮层外部任意处关闭详情 / 参考价说明
  useEffect(() => {
    if (!detail && !priceInfo) return;
    const h = (e: MouseEvent) => {
      const t = e.target as Node;
      if (popRef.current?.contains(t)) return;
      if (btnRef.current?.contains(t)) return;
      if (priceInfoRef.current?.contains(t)) return;
      if (priceInfoBtnRef.current?.contains(t)) return;
      setPriceInfo(null);
      closeDetail();
    };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [detail, priceInfo]);

  const openPriceInfo = (el: HTMLButtonElement) => {
    priceInfoBtnRef.current = el;
    const r = el.getBoundingClientRect();
    const W = 320;
    const H = 320;
    let left = r.left;
    if (left + W > window.innerWidth - 8) left = Math.max(8, window.innerWidth - W - 8);
    let top = r.bottom + 4;
    if (top + H > window.innerHeight - 8) top = Math.max(8, r.top - H - 4);
    setPriceInfo({ left, top });
  };

  const toggle = (name: string) =>
    setExpanded((prev) => (prev === name ? null : name));

  const openDetail = (p: ProductRow, el: HTMLElement) => {
    if (detailTimer.current) {
      clearTimeout(detailTimer.current);
      detailTimer.current = null;
    }
    btnRef.current = el;
    const r = el.getBoundingClientRect();
    let left = r.right + 8;
    if (left + POP_W > window.innerWidth - 8) left = r.left - POP_W - 8;
    let top = r.top;
    if (top + POP_H > window.innerHeight - 8) top = Math.max(8, window.innerHeight - POP_H - 8);
    setDetail({ name: p.name, left, top });
  };

  if (products.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-neutral-200 py-16 text-center text-sm text-neutral-400">
        当前筛选条件下暂无产品
      </div>
    );
  }

  const detailProduct = detail ? products.find((p) => p.name === detail.name) : null;

  return (
    <div className="relative overflow-hidden rounded-xl border border-neutral-200 bg-white">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="border-b border-neutral-200 bg-neutral-50/80">
            {columns.map((c) => {
              const isPrice = c.key === "unitPrice";
              if (isPrice) {
                return (
                  <th
                    key={c.key}
                    style={{ minWidth: c.width }}
                    className={cn(
                      "whitespace-nowrap px-3 py-3 text-xs font-medium text-neutral-500",
                      c.align === "right" && "text-right",
                    )}
                  >
                    <span className="inline-flex items-center gap-1">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSort((s) =>
                            s?.key === c.key && s.dir === "asc"
                              ? { key: c.key, dir: "desc" }
                              : { key: c.key, dir: "asc" },
                          );
                        }}
                        className="inline-flex cursor-pointer select-none items-center gap-1 transition-colors hover:text-black"
                      >
                        {c.label}
                        {sort?.key === c.key ? (
                          sort.dir === "asc" ? (
                            <ArrowUpIcon className="h-3 w-3" />
                          ) : (
                            <ArrowDownIcon className="h-3 w-3" />
                          )
                        ) : (
                          <ArrowUpIcon className="h-3 w-3 text-neutral-300" />
                        )}
                      </button>
                      <button
                        ref={priceInfoBtnRef}
                        onMouseEnter={(e) => {
                          e.stopPropagation();
                          openPriceInfo(e.currentTarget);
                        }}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (priceInfo) setPriceInfo(null);
                          else openPriceInfo(e.currentTarget);
                        }}
                        className="flex h-4 w-4 items-center justify-center rounded-full border border-violet-200 text-[10px] font-bold leading-none text-violet-500 transition-colors hover:bg-violet-50"
                        aria-label="参考价计算方式说明"
                      >
                        ?
                      </button>
                    </span>
                  </th>
                );
              }
              return (
                <th
                  key={c.key}
                  style={{ minWidth: c.width }}
                  className={cn(
                    "whitespace-nowrap px-3 py-3 text-xs font-medium text-neutral-500",
                    c.align === "right" && "text-right",
                    c.align === "center" && "text-center",
                  )}
                >
                  {c.label}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {rows.map((p) => {
            const open = expanded === p.name;
            return (
              <ProductRowGroup
                key={p.name}
                p={p}
                columns={columns}
                open={open}
                quotes={quotesOf(p)}
                specActive={modelFilter[p.name] === p.spec}
                modelFilter={modelFilter[p.name] ?? ""}
                favs={favs}
                onToggle={() => toggle(p.name)}
                onFilterSpec={(spec) => {
                  // 规格型号筛选只作用于本 SPU 的明细表（型号文本与规格一致）
                  setModelFilter((prev) => ({
                    ...prev,
                    [p.name]: prev[p.name] === spec ? "" : spec,
                  }));
                  setExpanded(p.name);
                }}
                onModelFilter={(model) =>
                  setModelFilter((prev) => ({
                    ...prev,
                    [p.name]: prev[p.name] === model ? "" : model,
                  }))
                }
                onFav={(supplier) => toggleFav(p.name, supplier)}
                onDetail={(el) => openDetail(p, el)}
                onDetailClose={closeDetail}
                onProcure={(q) => setProcure({ p, q })}
              />
            );
          })}
        </tbody>
      </table>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-neutral-200 px-4 py-3">
        <p className="text-xs text-neutral-400">
          共 {sorted.length} 条 · 第 {page}/{totalPages} 页
          {Object.values(modelFilter).some(Boolean) && (
            <button
              onClick={() => setModelFilter({})}
              className="ml-2 rounded border border-neutral-200 px-1.5 py-0.5 text-neutral-500 transition-colors hover:border-violet-300 hover:text-violet-600"
            >
              清除筛选
            </button>
          )}
        </p>
        <Pages total={totalPages} current={page} onPage={setPage} />
      </div>

      {dataNote && (
        <p className="border-t border-neutral-100 bg-neutral-50/50 px-4 py-2.5 text-xs text-neutral-400">
          {dataNote}
        </p>
      )}

      {/* 参考价计算方式说明浮层（列头问号，悬浮/点击显示） */}
      {priceInfo && (
        <PriceInfoPopover
          medianCount={medianCount}
          weightedCount={weightedCount}
          left={priceInfo.left}
          top={priceInfo.top}
          innerRef={(el) => {
            priceInfoRef.current = el;
          }}
          onMouseLeave={() => setPriceInfo(null)}
        />
      )}

      {/* 主表详情弹层（fixed 定位，脱离表格裁剪） */}
      {detailProduct && detail && (
        <DetailPopover
          p={detailProduct}
          left={detail.left}
          top={detail.top}
          width={POP_W}
          closing={detail.closing}
          innerRef={(el) => {
            popRef.current = el;
          }}
          onClose={closeDetail}
          onMouseEnter={cancelCloseDetail}
          onMouseLeave={closeDetail}
        />
      )}

      {/* 发起采购模态框（直接采购 / 联合采购） */}
      {procure && (
        <ProcurementModal
          product={procure.p.name}
          sku={procure.q}
          onClose={() => setProcure(null)}
        />
      )}
    </div>
  );
}

/** 单个 SPU 行 + 可选的供应商明细展开行。 */
function ProductRowGroup({
  p,
  columns,
  open,
  quotes,
  specActive,
  modelFilter,
  favs,
  onToggle,
  onFilterSpec,
  onModelFilter,
  onFav,
  onDetail,
  onDetailClose,
  onProcure,
}: {
  p: ProductRow;
  columns: TableColumn[];
  open: boolean;
  quotes: SupplierQuote[];
  specActive: boolean;
  modelFilter: string;
  favs: Set<string>;
  onToggle: () => void;
  onFilterSpec: (spec: string) => void;
  onModelFilter: (model: string) => void;
  onFav: (supplier: string) => void;
  onDetail: (el: HTMLElement) => void;
  onDetailClose: () => void;
  onProcure: (q: SupplierQuote) => void;
}) {
  return (
    <>
      <tr
        onClick={onToggle}
        className="group cursor-pointer border-b border-neutral-100 transition-colors last:border-0 hover:bg-neutral-50/70"
      >
        {columns.map((c) => {
          if (c.key === "name") {
            return (
              <td key={c.key} className="px-3 py-3">
                <div className="flex items-center gap-3">
                  <ThumbZoom name={p.name} image={p.image} />
                  <div className="min-w-0">
                    <p className="line-clamp-2 text-sm leading-snug text-neutral-800">
                      {p.name}
                    </p>
                  </div>
                </div>
              </td>
            );
          }
          if (c.key === "spec") {
            return (
              <td key={c.key} className="px-3 py-3">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onFilterSpec(p.spec);
                  }}
                  title="点击筛选本 SPU 的供应商明细"
                  className={cn(
                    "inline-flex max-w-full items-center gap-1 rounded-md border px-2 py-1 text-xs text-neutral-600 transition-colors hover:border-violet-300 hover:text-violet-600",
                    specActive
                      ? "gradient-text border-violet-200 font-medium"
                      : "border-neutral-200",
                  )}
                >
                  <span className="truncate">{p.spec || "—"}</span>
                  <FunnelIcon className="h-3 w-3 shrink-0 opacity-40" />
                </button>
              </td>
            );
          }
          if (c.key === "unitPrice") {
            return (
              <td key={c.key} className="whitespace-nowrap px-3 py-3 text-right">
                <span className="gradient-text text-base font-bold">
                  ¥{fmt(p.unitPrice)}
                </span>
                <span className="block text-xs text-neutral-400">
                  / {p.unit || "—"}
                </span>
              </td>
            );
          }
          if (c.key === "action") {
            return (
              <td key={c.key} className="whitespace-nowrap px-3 py-3">
                <div className="flex flex-col items-center gap-1">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggle();
                    }}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs transition-colors",
                      open
                        ? "border-violet-300 bg-violet-50 text-violet-600"
                        : "border-neutral-200 text-neutral-600 hover:border-violet-300 hover:text-violet-600",
                    )}
                  >
                    查看供应商
                    <span
                      className={cn(
                        "rounded-full px-1.5 text-[10px] font-semibold",
                        open
                          ? "bg-violet-100 text-violet-600"
                          : "bg-neutral-100 text-neutral-500",
                      )}
                    >
                      {quotes.length}
                    </span>
                    <ChevronDownIcon
                      className={cn(
                        "h-3 w-3 transition-transform",
                        open && "rotate-180",
                      )}
                    />
                  </button>
                  <a
                    href="#"
                    onMouseEnter={(e) => {
                      e.stopPropagation();
                      onDetail(e.currentTarget);
                    }}
                    onMouseLeave={onDetailClose}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      onDetail(e.currentTarget);
                    }}
                    className="text-xs font-medium text-violet-500 underline-offset-2 transition-colors hover:text-violet-700 hover:underline"
                  >
                    详情
                  </a>
                </div>
              </td>
            );
          }
          return (
            <td
              key={c.key}
              className={cn(
                "px-3 py-3 tabular-nums text-neutral-700",
                c.align === "right" && "text-right",
                c.align === "center" && "text-center",
              )}
            >
              {"—"}
            </td>
          );
        })}
      </tr>
      {open && (
        <tr className="border-b border-neutral-100 bg-neutral-50/50">
          <td colSpan={columns.length} className="p-0">
            <SupplierDetail
              p={p}
              quotes={quotes}
              modelFilter={modelFilter}
              onModelFilter={onModelFilter}
              favs={favs}
              onFav={onFav}
              onProcure={onProcure}
            />
          </td>
        </tr>
      )}
    </>
  );
}
