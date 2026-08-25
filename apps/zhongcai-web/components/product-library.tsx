"use client";

import {
  AdjustmentsHorizontalIcon,
  MagnifyingGlassIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import { FeaturedCards } from "components/featured-cards";
import { FilterSidebar } from "components/filter-sidebar";
import { PageSkeleton } from "components/skeletons";
import { ProductsTable } from "components/products-table";
import { loadExcelData } from "lib/excel";
import { ExcelData } from "lib/types";
import { cn, inRange, parseRange } from "lib/utils";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

/**
 * 产品库页面（数据全部来自 Excel，刷新即生效）。
 * 页面骨架由 AppShell 提供（导航/页脚/侧边栏），此处仅渲染内容区。
 */
export function ProductLibrary() {
  const [data, setData] = useState<ExcelData | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [category, setCategory] = useState("全部");
  const [search, setSearch] = useState("");
  const [selections, setSelections] = useState<Record<string, string>>({});
  const [period, setPeriod] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    loadExcelData()
      .then((d) => {
        setData(d);
        setPeriod(d.config.periods[0] ?? "昨天");
      })
      .catch((e) => setError(e instanceof Error ? e.message : "加载失败"));
  }, []);

  // 实时轮询 Excel：修改文件后无需重启，最长 3s 内自动更新（也可手动刷新）
  // 仅当内容真正变化时才 setData，避免产生新引用导致分页/筛选状态被重置
  useEffect(() => {
    const t = setInterval(async () => {
      try {
        const d = await loadExcelData();
        setData((prev) => {
          if (prev && JSON.stringify(prev) === JSON.stringify(d)) return prev;
          setError(null);
          return d;
        });
      } catch {
        /* 文件读取中暂时忽略 */
      }
    }, 3000);
    return () => clearInterval(t);
  }, []);

  const filtered = useMemo(() => {
    if (!data) return [];
    const kw = search.trim().toLowerCase();
    const priceRange = parseRange(selections["价格区间"] ?? "不限");
    const moqRange = parseRange(selections["起订量"] ?? "不限");
    return data.products.filter((p) => {
      if (category !== "全部" && p.category !== category) return false;
      if (kw && !p.name.toLowerCase().includes(kw)) return false;
      if (priceRange && !inRange(p.unitPrice, priceRange)) return false;
      if (moqRange && !inRange(p.moq, moqRange)) return false;
      return true;
    });
  }, [data, category, search, selections]);

  const featuredFiltered = useMemo(() => {
    if (!data) return [];
    const kw = search.trim().toLowerCase();
    return data.featured.filter((f) => {
      if (category !== "全部" && f.category !== category) return false;
      if (kw && !f.name.toLowerCase().includes(kw)) return false;
      return true;
    });
  }, [data, category, search]);

  if (error) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
        <p className="text-sm text-neutral-500">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="rounded-full border border-neutral-200 px-5 py-2 text-sm transition-colors hover:border-neutral-300 hover:text-black"
        >
          重新加载
        </button>
      </div>
    );
  }

  if (!data) return <PageSkeleton />;

  const selectFilter = (group: string, opt: string) =>
    setSelections((s) => ({ ...s, [group]: opt }));

  return (
    <div className="bg-neutral-50">
      <main className="flex-1">
        <div className="mx-auto w-full max-w-[1400px] px-4 py-6 sm:px-6">
          {/* 页头 */}
          <div className="flex items-end justify-between">
            <div>
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                {data.config.pageTitle}
              </h1>
              {data.config.pageSubtitle && (
                <p className="mt-1 text-sm text-neutral-500">
                  {data.config.pageSubtitle}
                </p>
              )}
            </div>
            {/* 移动端筛选入口 */}
            <button
              onClick={() => setDrawerOpen(true)}
              className="flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-4 py-1.5 text-sm text-neutral-600 transition-colors hover:border-neutral-300 hover:text-black lg:hidden"
            >
              <AdjustmentsHorizontalIcon className="h-4 w-4" />
              筛选
            </button>
          </div>

          {/* 快捷入口 */}
          {data.entries.length > 0 && (
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {data.entries.map((e) => (
                <a
                  key={e.title}
                  href="/"
                  onClick={(ev) => {
                    ev.preventDefault();
                    toast("示例入口", { description: e.title });
                  }}
                  className="group flex items-center gap-3 rounded-xl border border-neutral-200 bg-white px-4 py-3 transition-all hover:-translate-y-0.5 hover:border-violet-200 hover:shadow-sm"
                >
                  <span className="gradient-bg flex h-9 w-9 flex-none items-center justify-center rounded-lg text-lg text-white">
                    {e.title.charAt(0)}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium text-neutral-800">
                      {e.title}
                    </span>
                    <span className="block truncate text-xs text-neutral-400">
                      {e.desc}
                    </span>
                  </span>
                </a>
              ))}
            </div>
          )}

          <div className="mt-6 flex gap-6">
            {/* 桌面端筛选侧栏 */}
            <aside className="hidden w-60 shrink-0 self-start rounded-xl border border-neutral-200 bg-white px-4 lg:block">
              <FilterSidebar
                categories={data.categories.map((c) => c.name)}
                groups={data.filters}
                selectedCategory={category}
                onCategory={(c) => {
                  setCategory(c);
                  setDrawerOpen(false);
                }}
                selections={selections}
                onSelect={selectFilter}
              />
            </aside>

            {/* 主内容 */}
            <div className="min-w-0 flex-1">
              {/* 工具栏：搜索 + 周期 + 操作按钮 */}
              <div className="flex flex-wrap items-center gap-3">
                <div className="relative min-w-52 flex-1">
                  <MagnifyingGlassIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                  <input
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="搜索产品 / 规格 / 供应商…"
                    className="w-full rounded-full border border-neutral-200 bg-white py-2 pl-9 pr-3 text-sm placeholder:text-neutral-400 focus:border-neutral-300"
                  />
                </div>
                <div className="flex items-center rounded-full border border-neutral-200 bg-white p-0.5">
                  {data.config.periods.map((p) => (
                    <button
                      key={p}
                      onClick={() => setPeriod(p)}
                      className={cn(
                        "rounded-full px-3.5 py-1 text-sm transition-all",
                        period === p
                          ? "gradient-bg font-medium text-white"
                          : "text-neutral-500 hover:text-black",
                      )}
                    >
                      {p}
                    </button>
                  ))}
                </div>
                <button
                  onClick={() => toast("示例功能", { description: "「导出数据」接入后端后实现" })}
                  className="rounded-full border border-neutral-200 bg-white px-4 py-1.5 text-sm text-neutral-600 transition-colors hover:border-neutral-300 hover:text-black"
                >
                  导出数据
                </button>
                <button
                  onClick={() => toast("示例功能", { description: "「列表配置」接入后端后实现" })}
                  className="rounded-full border border-neutral-200 bg-white px-4 py-1.5 text-sm text-neutral-600 transition-colors hover:border-neutral-300 hover:text-black"
                >
                  列表配置
                </button>
              </div>

              {/* 精选商品 */}
              {featuredFiltered.length > 0 && (
                <div className="mt-5">
                  <FeaturedCards items={featuredFiltered} />
                </div>
              )}

              {/* 游客提示 */}
              {data.config.guestTip && (
                <div className="mt-5 flex items-center justify-between rounded-lg bg-gradient-to-r from-blue-50 to-violet-50 px-4 py-2.5 text-sm">
                  <span className="text-neutral-600">{data.config.guestTip}</span>
                  <a
                    href="/"
                    className="gradient-bg rounded-full px-3 py-1 text-xs font-medium text-white transition-all hover:opacity-90"
                  >
                    立即注册/登录
                  </a>
                </div>
              )}

              {/* 数据表格 */}
              <div className="mt-5">
                <ProductsTable
                  columns={data.columns}
                  products={filtered}
                  pageSize={data.config.pageSize}
                  dataNote={data.config.dataNote}
                />
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* 移动端筛选抽屉 */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="absolute inset-y-0 right-0 flex w-80 max-w-[85vw] flex-col bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-neutral-100 px-4 py-3">
              <span className="text-sm font-medium">筛选条件</span>
              <button
                onClick={() => setDrawerOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full text-neutral-500 hover:bg-neutral-100 hover:text-black"
                aria-label="关闭筛选"
              >
                <XMarkIcon className="h-5 w-5" />
              </button>
            </div>
            <div className="min-h-0 flex-1 px-4">
              <FilterSidebar
                categories={data.categories.map((c) => c.name)}
                groups={data.filters}
                selectedCategory={category}
                onCategory={(c) => {
                  setCategory(c);
                  setDrawerOpen(false);
                }}
                selections={selections}
                onSelect={selectFilter}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
