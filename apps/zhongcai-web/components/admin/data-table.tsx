import { ReactNode } from "react";

export interface Column<T> {
  header: string;
  /** 返回单元格内容；key 用于取字段 */
  render: (row: T) => ReactNode;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  rows: T[];
  keyField: keyof T;
}

export function DataTable<T>({
  columns,
  rows,
  keyField,
}: DataTableProps<T>) {
  return (
    <div className="overflow-x-auto rounded-xl border border-neutral-200 bg-white shadow-sm">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-neutral-200 bg-neutral-50/80 text-xs text-neutral-500">
          <tr>
            {columns.map((col) => (
              <th
                key={col.header}
                className="px-4 py-3 font-medium uppercase tracking-widest"
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-neutral-100">
          {rows.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length}
                className="px-4 py-14 text-center text-neutral-400"
              >
                暂无数据
              </td>
            </tr>
          ) : (
            rows.map((row) => (
              <tr
                key={String(row[keyField])}
                className="transition-colors hover:bg-neutral-50/80"
              >
                {columns.map((col) => (
                  <td
                    key={col.header}
                    className="px-4 py-3.5 text-neutral-700"
                  >
                    {col.render(row)}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

/** 状态标签组件（后台统一用，shadcn 柔和底色）。 */
export function StatusBadge({
  status,
  tone,
}: {
  status: string;
  tone: "green" | "blue" | "amber" | "red" | "gray";
}) {
  const tones: Record<string, string> = {
    green: "bg-emerald-50 text-emerald-700",
    blue: "bg-violet-50 text-violet-700",
    amber: "bg-amber-50 text-amber-700",
    red: "bg-red-50 text-red-600",
    gray: "bg-neutral-100 text-neutral-500",
  };
  return (
    <span
      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${tones[tone]}`}
    >
      {status}
    </span>
  );
}
