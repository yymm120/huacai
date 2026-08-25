export const metadata = {
  title: "仪表盘",
};

const STATS = [
  { label: "总计划数", value: "128", trend: "+12 本周", up: true },
  { label: "募集中", value: "36", trend: "进行中", up: null },
  { label: "已达标", value: "87", trend: "累计", up: null },
  { label: "待退款", value: "5", trend: "需处理", up: false },
];

const BARS = [40, 65, 50, 80, 72, 90, 68, 85, 95, 78, 88, 100];

const TODOS = [
  { id: "T-1", type: "计划审核", dot: "bg-blue-600", desc: "「便携咖啡手冲壶 众筹」待审核", time: "10 分钟前" },
  { id: "T-2", type: "退款处理", dot: "bg-red-500", desc: "「山茶油 家庭装联采」募集失败，5 笔待退款", time: "1 小时前" },
  { id: "T-3", type: "合同跟踪", dot: "bg-amber-500", desc: "「石墨烯发热坐垫」合同待供应商签字", time: "3 小时前" },
];

export default function AdminDashboardPage() {
  return (
    <div className="animate-fadeIn">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">仪表盘</h1>
        <p className="mt-1 text-sm text-neutral-500">
          平台运营数据一览
        </p>
      </div>

      {/* 统计卡片 */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {STATS.map((stat) => (
          <div
            key={stat.label}
            className="rounded-lg border border-neutral-200 bg-white p-5 transition-all hover:-translate-y-0.5 hover:border-neutral-300 hover:shadow-sm"
          >
            <p className="text-xs uppercase tracking-widest text-neutral-400">
              {stat.label}
            </p>
            <p className="mt-2 text-3xl font-bold tabular-nums">{stat.value}</p>
            <p
              className={
                "mt-1 text-xs " +
                (stat.up === true
                  ? "text-emerald-600"
                  : stat.up === false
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
            {BARS.map((h, i) => (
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
            {TODOS.map((todo) => (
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
