import { DataTable, StatusBadge, Column } from "components/admin/data-table";

export const metadata = {
  title: "用户管理",
};

interface UserRow {
  id: string;
  phone: string;
  role: "发起人" | "参与用户";
  joinedAt: string;
  orderCount: number;
  status: "正常" | "已封禁";
}

const ROWS: UserRow[] = [
  { id: "U-001", phone: "138****0001", role: "发起人", joinedAt: "2026-07-01", orderCount: 3, status: "正常" },
  { id: "U-002", phone: "139****0002", role: "参与用户", joinedAt: "2026-07-05", orderCount: 5, status: "正常" },
  { id: "U-003", phone: "137****0003", role: "参与用户", joinedAt: "2026-07-12", orderCount: 1, status: "正常" },
  { id: "U-004", phone: "136****0004", role: "发起人", joinedAt: "2026-07-18", orderCount: 0, status: "已封禁" },
];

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

export default function AdminUsersPage() {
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
        <DataTable columns={COLUMNS} rows={ROWS} keyField="id" />
      </div>
    </div>
  );
}
