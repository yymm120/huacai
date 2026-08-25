import { DataTable, StatusBadge, Column } from "components/admin/data-table";

export const metadata = {
  title: "订单管理",
};

interface OrderRow {
  id: string;
  plan: string;
  user: string;
  qty: number;
  delivery: "直邮" | "入仓代售";
  amount: string;
  status: "已付款" | "已退款" | "退款中";
}

const ROWS: OrderRow[] = [
  { id: "O-001", plan: "桌面智能早餐机", user: "用户A", qty: 2, delivery: "直邮", amount: "¥398.00", status: "已付款" },
  { id: "O-002", plan: "天然乳胶枕", user: "用户B", qty: 4, delivery: "入仓代售", amount: "¥636.00", status: "已付款" },
  { id: "O-003", plan: "山茶油 家庭装", user: "用户C", qty: 1, delivery: "直邮", amount: "¥128.00", status: "已退款" },
  { id: "O-004", plan: "山茶油 家庭装", user: "用户D", qty: 2, delivery: "直邮", amount: "¥256.00", status: "退款中" },
];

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

export default function AdminOrdersPage() {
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
        <DataTable columns={COLUMNS} rows={ROWS} keyField="id" />
      </div>
    </div>
  );
}
