"use client";

import { cn } from "lib/utils";
import { useState } from "react";

export interface OrderItem {
  id: string;
  title: string;
  qty: number;
  delivery: string;
  amount: string;
  status: "已付款" | "退款中" | "已退款";
  /** 项目归属：我发起 / 我加入 */
  source: "发起" | "加入";
}

const TABS = ["我的项目", "我的合同", "订单记录"] as const;

const STATUS_STYLE: Record<OrderItem["status"], string> = {
  已付款: "bg-violet-50 text-violet-700",
  退款中: "bg-amber-50 text-amber-700",
  已退款: "bg-neutral-100 text-neutral-500",
};

const SOURCE_STYLE: Record<OrderItem["source"], string> = {
  发起: "bg-blue-50 text-blue-700",
  加入: "bg-emerald-50 text-emerald-700",
};

/** 筛选胶囊（选中态渐变底）。options 传 {label, value}，避免展示文案与数据值不一致。 */
function FilterChips({
  options,
  value,
  onChange,
}: {
  options: { label: string; value: string }[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="flex items-center gap-2">
      {options.map((opt) => {
        const active = value === opt.value;
        return (
          <button
            key={opt.value}
            onClick={() => onChange(opt.value)}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-sm transition-all active:scale-95",
              active
                ? "gradient-bg border-transparent text-white shadow-sm"
                : "border-neutral-200 bg-white text-neutral-600 hover:border-neutral-300 hover:text-black",
            )}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

function OrderList({ items }: { items: OrderItem[] }) {
  if (items.length === 0) {
    return (
      <div className="mt-8 flex flex-col items-center gap-3 py-16 text-sm text-neutral-400">
        <svg
          viewBox="0 0 24 24"
          className="h-8 w-8"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M9 12h6m-6 4h6m2 5H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5.586a1 1 0 0 1 .707.293l5.414 5.414a1 1 0 0 1 .293.707V19a2 2 0 0 1-2 2Z"
          />
        </svg>
        当前筛选条件下暂无记录
      </div>
    );
  }
  return (
    <ul className="mt-6 animate-fadeIn space-y-3">
      {items.map((item) => (
        <li
          key={item.id}
          className="group flex items-center justify-between rounded-lg border border-neutral-200 bg-white p-4 transition-all hover:border-neutral-300 hover:shadow-sm"
        >
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <p className="truncate text-sm font-medium text-neutral-900">
                {item.title}
              </p>
              <span
                className={cn(
                  "flex-none rounded-full px-2 py-0.5 text-xs font-medium",
                  SOURCE_STYLE[item.source],
                )}
              >
                我{item.source}
              </span>
            </div>
            <p className="mt-1 text-xs text-neutral-500">
              {item.id} · {item.delivery} · 数量 {item.qty}
            </p>
          </div>
          <div className="ml-4 flex flex-none flex-col items-end gap-1.5">
            <p className="text-sm font-semibold tabular-nums">{item.amount}</p>
            <span
              className={cn(
                "rounded-full px-2.5 py-0.5 text-xs font-medium",
                STATUS_STYLE[item.status],
              )}
            >
              {item.status}
            </span>
          </div>
        </li>
      ))}
    </ul>
  );
}

/** 个人中心：我的项目（合并发起/加入 + 筛选）、我的合同、订单记录（状态筛选）。 */
export function OrderTabs({ orders }: { orders: OrderItem[] }) {
  const [active, setActive] = useState(0);
  const [sourceFilter, setSourceFilter] = useState("全部");
  const [statusFilter, setStatusFilter] = useState("全部");

  const projects = orders.filter(
    (o) => sourceFilter === "全部" || o.source === sourceFilter,
  );
  const records = orders.filter(
    (o) => statusFilter === "全部" || o.status === statusFilter,
  );

  return (
    <div>
      {/* Tab */}
      <div className="flex gap-1 border-b border-neutral-200">
        {TABS.map((tab, i) => {
          const isActive = active === i;
          return (
            <button
              key={tab}
              onClick={() => setActive(i)}
              className={cn(
                "relative -mb-px border-b-2 px-4 py-2.5 text-sm transition-colors",
                isActive
                  ? "border-black font-medium text-black"
                  : "border-transparent text-neutral-500 hover:text-black",
              )}
            >
              {tab}
              <span
                className={cn(
                  "absolute inset-x-4 -bottom-[2px] h-0.5 bg-black transition-opacity",
                  isActive ? "opacity-100" : "opacity-0",
                )}
              />
            </button>
          );
        })}
      </div>

      {/* 我的项目：我发起的 + 我加入的合并，可按归属筛选 */}
      {active === 0 && (
        <div>
          <div className="mt-5">
            <FilterChips
              options={[
                { label: "全部", value: "全部" },
                { label: "我发起的", value: "发起" },
                { label: "我加入的", value: "加入" },
              ]}
              value={sourceFilter}
              onChange={setSourceFilter}
            />
          </div>
          <OrderList items={projects} />
        </div>
      )}

      {/* 我的合同 */}
      {active === 1 && (
        <div className="mt-8 flex flex-col items-center gap-3 py-16 text-sm text-neutral-400">
          <svg
            viewBox="0 0 24 24"
            className="h-8 w-8"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z"
            />
          </svg>
          暂无合同，发起或加入计划后自动生成
        </div>
      )}

      {/* 订单记录：原「退款」，可按订单状态筛选 */}
      {active === 2 && (
        <div>
          <div className="mt-5">
            <FilterChips
              options={[
                { label: "全部", value: "全部" },
                { label: "已付款", value: "已付款" },
                { label: "退款中", value: "退款中" },
                { label: "已退款", value: "已退款" },
              ]}
              value={statusFilter}
              onChange={setStatusFilter}
            />
          </div>
          <OrderList items={records} />
        </div>
      )}
    </div>
  );
}
