"use client";

import { DataTable, StatusBadge, Column } from "components/admin/data-table";
import { TableSkeleton } from "components/skeletons";
import { useSiteData } from "lib/use-site-data";
import { formatMoney } from "lib/utils";
import { useMemo } from "react";

interface OrderRow {
  id: string;
  plan: string;
  user: string;
  qty: number;
  delivery: string;
  amount: string;
  status: "已付款" | "已退款" | "退款中";
}

const STATUS_TONE: Record<OrderRow["status"], "green" | "blue" | "amber" | "gray"> = {
  已付款: "green",
  已退款: "gray",
  退款中: "amber",
};

const COLUMNS: Column<OrderRow>[] = [
  { header: "订单号", render: (r) => <span className="text-neutral-400">{r.id}</span> },
  { header: "所属计划", render: (r) => r.plan },
  { header: "用户", render: (r) => r.user },
  { header: "数量", render: (r) => <span className="tabular-nums">{r.qty}</span> },
  { header: "交付方式", render: (r) => r.delivery },
  { header: "金额", render: (r) => <span className="font-medium tabular-nums">{r.amount}</span> },
  {
    header: "状态",
    render: (r) => <StatusBadge status={r.status} tone={STATUS_TONE[r.status]} />,
  },
  {
    header: "操作",
    render: (r) =>
      r.status === "已付款" ? (
        <button className="rounded-full border border-red-200 px-3 py-1 text-xs text-red-600 transition-colors hover:bg-red-50">
          退款
        </button>
      ) : (
        <span className="text-xs text-neutral-300">—</span>
      ),
  },
];

/** 订单管理（数据驱动）：订单列表由 众采配置.xlsx 提供。 */
export function AdminOrdersView() {
  const data = useSiteData();

  const rows = useMemo<OrderRow[]>(
    () =>
      data
        ? data.adminOrders.map((o) => ({
            id: o.id,
            plan: o.plan,
            user: o.user,
            qty: o.qty,
            delivery: o.delivery,
            amount: `¥${formatMoney(o.amountCents)}`,
            status: o.status,
          }))
        : [],
    [data],
  );

  return (
    <div className="animate-fadeIn">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">订单管理</h1>
          <p className="mt-1 text-sm text-neutral-500">查看与处理平台订单</p>
        </div>
        <div className="flex gap-2">
          <input
            type="search"
            placeholder="搜索订单…"
            className="w-48 rounded-sm border border-neutral-300 bg-white px-3 py-2 text-sm transition-colors focus:border-neutral-400"
          />
          <button className="rounded-full border border-neutral-200 bg-white px-4 py-2 text-sm text-neutral-600 transition-colors hover:border-neutral-900 hover:text-black">
            导出
          </button>
        </div>
      </div>
      <div className="mt-6">
        {data ? (
          <DataTable columns={COLUMNS} rows={rows} keyField="id" />
        ) : (
          <TableSkeleton rows={4} />
        )}
      </div>
    </div>
  );
}
