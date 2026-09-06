"use client";

import { DataTable, StatusBadge, Column } from "components/admin/data-table";
import { TableSkeleton } from "components/skeletons";
import { useSiteData } from "lib/use-site-data";
import { useMemo } from "react";

interface UserRow {
  id: string;
  phone: string;
  role: "发起人" | "参与用户";
  joinedAt: string;
  orderCount: number;
  status: "正常" | "已封禁";
}

const COLUMNS: Column<UserRow>[] = [
  { header: "用户 ID", render: (r) => <span className="text-neutral-400">{r.id}</span> },
  { header: "手机号", render: (r) => <span className="tabular-nums">{r.phone}</span> },
  {
    header: "角色",
    render: (r) => (
      <StatusBadge status={r.role} tone={r.role === "发起人" ? "blue" : "gray"} />
    ),
  },
  { header: "注册时间", render: (r) => r.joinedAt },
  { header: "订单数", render: (r) => <span className="tabular-nums">{r.orderCount}</span> },
  {
    header: "状态",
    render: (r) => (
      <StatusBadge status={r.status} tone={r.status === "正常" ? "green" : "red"} />
    ),
  },
  {
    header: "操作",
    render: (r) =>
      r.status === "正常" ? (
        <button className="rounded-full border border-red-200 px-3 py-1 text-xs text-red-600 transition-colors hover:bg-red-50">
          封禁
        </button>
      ) : (
        <button className="rounded-full border border-neutral-200 px-3 py-1 text-xs text-neutral-600 transition-colors hover:border-neutral-900 hover:text-black">
          解封
        </button>
      ),
  },
];

/** 用户管理（数据驱动）：用户列表由 众采配置.xlsx 提供。 */
export function AdminUsersView() {
  const data = useSiteData();

  const rows = useMemo<UserRow[]>(
    () =>
      data
        ? data.users.map((u) => ({
            id: u.id,
            phone: u.phone,
            role: u.role,
            joinedAt: u.joinedAt,
            orderCount: u.orderCount,
            status: u.status,
          }))
        : [],
    [data],
  );

  return (
    <div className="animate-fadeIn">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">用户管理</h1>
          <p className="mt-1 text-sm text-neutral-500">管理平台注册用户</p>
        </div>
        <input
          type="search"
          placeholder="搜索用户…"
          className="w-48 rounded-sm border border-neutral-300 bg-white px-3 py-2 text-sm transition-colors focus:border-neutral-400"
        />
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
