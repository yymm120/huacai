"use client";

import { DataTable, StatusBadge, Column } from "components/admin/data-table";
import { TableSkeleton } from "components/skeletons";
import { useSiteData } from "lib/use-site-data";
import { formatMoneyShort } from "lib/utils";
import { useMemo } from "react";

interface PlanRow {
  id: string;
  title: string;
  initiator: string;
  goal: string;
  raised: string;
  status: "募集中" | "已达标" | "已截止" | "生产中";
}

const STATUS_TONE: Record<PlanRow["status"], "green" | "blue" | "amber" | "gray"> = {
  募集中: "green",
  已达标: "blue",
  已截止: "gray",
  生产中: "amber",
};

const COLUMNS: Column<PlanRow>[] = [
  { header: "计划 ID", render: (r) => <span className="text-neutral-400">{r.id}</span> },
  { header: "项目名称", render: (r) => <span className="font-medium">{r.title}</span> },
  { header: "发起人", render: (r) => r.initiator },
  { header: "目标金额", render: (r) => r.goal },
  { header: "已募金额", render: (r) => r.raised },
  {
    header: "状态",
    render: (r) => <StatusBadge status={r.status} tone={STATUS_TONE[r.status]} />,
  },
  {
    header: "操作",
    render: (r) => (
      <button className="rounded-full border border-neutral-200 px-3 py-1 text-xs text-neutral-600 transition-colors hover:border-neutral-900 hover:text-black">
        {r.status === "募集中" ? "下架" : "查看"}
      </button>
    ),
  },
];

/** 计划管理（数据驱动）：计划列表由 众采配置.xlsx 提供。 */
export function AdminPlansView() {
  const data = useSiteData();

  const rows = useMemo<PlanRow[]>(
    () =>
      data
        ? data.plans.map((p) => ({
            id: p.id,
            title: p.title,
            initiator: p.initiator,
            goal: `¥${formatMoneyShort(p.goalCents)}`,
            raised: `¥${formatMoneyShort(p.raisedCents)}`,
            status: p.status,
          }))
        : [],
    [data],
  );

  return (
    <div className="animate-fadeIn">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">计划管理</h1>
          <p className="mt-1 text-sm text-neutral-500">审核与维护平台联采计划</p>
        </div>
        <div className="flex gap-2">
          <input
            type="search"
            placeholder="搜索计划…"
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
          <TableSkeleton rows={6} />
        )}
      </div>
    </div>
  );
}
