"use client";

import { AdminDashboardSkeleton } from "components/skeletons";
import { useSiteData } from "lib/use-site-data";

/** 仪表盘（数据驱动）：统计卡片 / 募集趋势 / 待办由 众采配置.xlsx 提供。 */
export function AdminDashboardView() {
  const data = useSiteData();

  if (!data) return <AdminDashboardSkeleton />;

  return (
    <div className="animate-fadeIn">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">仪表盘</h1>
        <p className="mt-1 text-sm text-neutral-500">平台运营数据一览</p>
      </div>

      {/* 统计卡片 */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {data.stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-lg border border-neutral-200 bg-white p-5 transition-all hover:-translate-y-0.5 hover:border-neutral-300 hover:shadow-sm"
          >
            <p className="text-xs uppercase tracking-widest text-neutral-400">
              {stat.label}
            </p>
            <p className="mt-2 text-3xl font-bold tabular-nums">
              {stat.value}
            </p>
            <p
              className={
                "mt-1 text-xs " +
                (stat.up === "up"
                  ? "text-emerald-600"
                  : stat.up === "down"
                    ? "text-red-500"
                    : "text-neutral-400")
              }
            >
              {stat.trend}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        {/* 趋势图 */}
        <div className="rounded-lg border border-neutral-200 bg-white p-5 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-medium uppercase tracking-widest text-neutral-500">
              近 30 天募集金额趋势
            </h2>
            <span className="gradient-bg rounded-full px-2.5 py-0.5 text-xs font-medium text-white">
              单位：万元
            </span>
          </div>
          <div className="mt-6 flex h-48 items-end justify-between gap-2">
            {data.trendBars.map((h, i) => (
              <div
                key={i}
                className="group relative flex h-full w-full items-end"
              >
                <div
                  className="w-full rounded-t-sm bg-violet-100 transition-all duration-300 group-hover:bg-violet-500"
                  style={{ height: `${h}%` }}
                />
                <span className="pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-sm bg-black px-2 py-0.5 text-[10px] text-white opacity-0 transition-opacity group-hover:opacity-100">
                  {h * 0.8}万
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* 待办列表 */}
        <div className="rounded-lg border border-neutral-200 bg-white p-5">
          <h2 className="text-sm font-medium uppercase tracking-widest text-neutral-500">
            待办事项
          </h2>
          <ul className="mt-4 space-y-4">
            {data.todos.map((todo) => (
              <li key={todo.id} className="group flex gap-3 rounded-md p-2 transition-colors hover:bg-neutral-50">
                <span
                  className={`mt-1 h-2 w-2 flex-none rounded-full ${todo.dot}`}
                />
                <div>
                  <p className="text-sm text-neutral-700">{todo.desc}</p>
                  <p className="mt-0.5 text-xs text-neutral-400">
                    {todo.type} · {todo.time}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
