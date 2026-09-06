"use client";

import { DataTable, StatusBadge, Column } from "components/admin/data-table";
import { TableSkeleton } from "components/skeletons";
import { useSiteData } from "lib/use-site-data";
import { formatMoney } from "lib/utils";
import { useMemo } from "react";

interface ContractRow {
  id: string;
  plan: string;
  supplier: string;
  price: string;
  status: "待发送" | "待签字" | "已生效" | "已拒绝" | "已过期";
}

const STATUS_TONE: Record<ContractRow["status"], "green" | "blue" | "amber" | "red" | "gray"> = {
  待发送: "gray",
  待签字: "amber",
  已生效: "green",
  已拒绝: "red",
  已过期: "gray",
};

const COLUMNS: Column<ContractRow>[] = [
  { header: "合同编号", render: (r) => <span className="text-neutral-400">{r.id}</span> },
  { header: "所属计划", render: (r) => <span className="font-medium">{r.plan}</span> },
  { header: "供应商", render: (r) => r.supplier },
  { header: "锁定单价", render: (r) => <span className="tabular-nums">{r.price}</span> },
  {
    header: "状态",
    render: (r) => <StatusBadge status={r.status} tone={STATUS_TONE[r.status]} />,
  },
  {
    header: "操作",
    render: () => (
      <button className="rounded-full border border-neutral-200 px-3 py-1 text-xs text-neutral-600 transition-colors hover:border-neutral-900 hover:text-black">
        查看
      </button>
    ),
  },
];

/** 合同管理（数据驱动）：合同列表由 众采配置.xlsx 提供。 */
export function AdminContractsView() {
  const data = useSiteData();

  const rows = useMemo<ContractRow[]>(
    () =>
      data
        ? data.contracts.map((c) => ({
            id: c.id,
            plan: c.plan,
            supplier: c.supplier,
            price: `¥${formatMoney(c.priceCents)}`,
            status: c.status,
          }))
        : [],
    [data],
  );

  return (
    <div className="animate-fadeIn">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">合同管理</h1>
          <p className="mt-1 text-sm text-neutral-500">跟踪采购合同签署状态</p>
        </div>
        <input
          type="search"
          placeholder="搜索合同…"
          className="w-48 rounded-sm border border-neutral-300 bg-white px-3 py-2 text-sm transition-colors focus:border-neutral-400"
        />
      </div>
      <div className="mt-6">
        {data ? (
          <DataTable columns={COLUMNS} rows={rows} keyField="id" />
        ) : (
          <TableSkeleton rows={5} />
        )}
      </div>
    </div>
  );
}
