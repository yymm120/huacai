"use client";

import { ChevronDownIcon } from "@heroicons/react/24/outline";
import { ProjectCard, ProjectCardProps } from "components/project/project-card";
import { ExplorerSkeleton } from "components/skeletons";
import { useSiteData } from "lib/use-site-data";
import { cn, formatPercent } from "lib/utils";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { toProjectCards } from "./plan-cards";

const SORTS = [
  { key: "latest", label: "最新发布" },
  { key: "hot", label: "最热支持" },
  { key: "progress", label: "募集进度" },
];

/** 项目列表页：左侧分类筛选 + 排序，全部同步到 URL；数据由 众采配置.xlsx 驱动。 */
export function ProjectExplorer() {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const data = useSiteData();

  const projects = useMemo<ProjectCardProps[]>(
    () => (data ? toProjectCards(data.plans) : []),
    [data],
  );
  // 分类由数据推导（含「全部」），Excel 里加新分类即出现在筛选栏
  const categories = useMemo(
    () => ["全部", ...new Set(projects.map((p) => p.category))],
    [projects],
  );

  const category = searchParams.get("category") ?? "全部";
  const sort = searchParams.get("sort") ?? "latest";

  const [openSort, setOpenSort] = useState(false);
  const sortRef = useRef<HTMLDivElement>(null);

  // 点击外部关闭排序下拉
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (sortRef.current && !sortRef.current.contains(e.target as Node)) {
        setOpenSort(false);
      }
    };
    window.addEventListener("click", onClick);
    return () => window.removeEventListener("click", onClick);
  }, []);

  const updateParam = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (
      !value ||
      (key === "category" && value === "全部") ||
      (key === "sort" && value === "latest")
    ) {
      params.delete(key);
    } else {
      params.set(key, value);
    }
    const qs = params.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
  };

  const filtered = useMemo(() => {
    let list = projects.filter(
      (p) => category === "全部" || p.category === category,
    );
    if (sort === "hot") {
      list = [...list].sort((a, b) => b.backers - a.backers);
    } else if (sort === "progress") {
      list = [...list].sort(
        (a, b) =>
          formatPercent(b.raisedCents, b.goalCents) -
          formatPercent(a.raisedCents, a.goalCents),
      );
    }
    return list;
  }, [projects, category, sort]);

  const categoryCount = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of projects) {
      counts.set(p.category, (counts.get(p.category) ?? 0) + 1);
    }
    return counts;
  }, [projects]);

  const hasFilters = category !== "全部" || sort !== "latest";

  if (!data) return <ExplorerSkeleton />;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            项目列表
          </h1>
          <p className="mt-1 text-sm text-neutral-500">
            按分类筛选你感兴趣的联采项目
          </p>
        </div>
        <p className="text-sm text-neutral-500" aria-live="polite">
          共{" "}
          <span className="font-semibold text-black">{filtered.length}</span>{" "}
          个项目
        </p>
      </div>

      <div className="mt-6 flex gap-10">
        {/* 左侧分类栏（桌面端） */}
        <aside className="hidden w-44 shrink-0 md:block">
          <h3 className="px-3 text-xs font-medium uppercase tracking-widest text-neutral-400">
            分类
          </h3>
          <ul className="mt-3 space-y-0.5">
            {categories.map((cat) => {
              const active = category === cat;
              return (
                <li key={cat}>
                  <button
                    onClick={() => updateParam("category", cat)}
                    className={cn(
                      "flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm transition-colors active:scale-[0.98]",
                      active
                        ? "bg-neutral-50 font-medium text-black"
                        : "text-neutral-600 hover:bg-neutral-50 hover:text-black",
                    )}
                  >
                    {cat}
                    <span className="text-xs text-neutral-300">
                      {cat === "全部"
                        ? projects.length
                        : categoryCount.get(cat) ?? 0}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </aside>

        <div className="min-w-0 flex-1">
          {/* 移动端分类胶囊 */}
          <div className="no-scrollbar -mx-4 mb-4 flex items-center gap-2 overflow-x-auto px-4 md:hidden">
            {categories.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  onClick={() => updateParam("category", cat)}
                  className={cn(
                    "whitespace-nowrap rounded-full border px-4 py-1.5 text-sm transition-all active:scale-95",
                    active
                      ? "gradient-bg border-transparent text-white shadow-sm"
                      : "border-neutral-200 bg-white text-neutral-600 hover:border-neutral-300 hover:text-black",
                  )}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* 工具栏：排序 */}
          <div className="flex items-center justify-end">
            <div className="relative" ref={sortRef}>
              <button
                onClick={() => setOpenSort((v) => !v)}
                className={cn(
                  "flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-sm transition-all active:scale-95",
                  openSort
                    ? "border-neutral-300 bg-neutral-50"
                    : "border-neutral-200 bg-white text-neutral-600 hover:border-neutral-300 hover:text-black",
                )}
              >
                {SORTS.find((s) => s.key === sort)?.label ?? "排序"}
                <ChevronDownIcon
                  className={cn(
                    "h-3.5 transition-transform",
                    openSort && "rotate-180",
                  )}
                />
              </button>
              {openSort && (
                <div className="absolute right-0 z-40 mt-2 w-40 overflow-hidden rounded-md border border-neutral-200 bg-white py-1 shadow-lg">
                  {SORTS.map((s) => {
                    const active = sort === s.key;
                    return (
                      <button
                        key={s.key}
                        onClick={() => {
                          updateParam("sort", s.key);
                          setOpenSort(false);
                        }}
                        className={cn(
                          "block w-full px-4 py-2 text-left text-sm transition-colors",
                          active
                            ? "bg-neutral-100 font-medium text-black"
                            : "text-neutral-600 hover:bg-neutral-50 hover:text-black",
                        )}
                      >
                        {s.label}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* 结果网格 */}
          {filtered.length > 0 ? (
            <ul
              key={`${category}-${sort}`}
              className="mt-6 grid grid-flow-row grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
            >
              {filtered.map((project) => (
                <li key={project.id}>
                  <ProjectCard project={project} />
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-16 flex flex-col items-center gap-4 text-center">
              <p className="text-sm text-neutral-400">该分类下暂无项目</p>
              {hasFilters && (
                <button
                  onClick={() => router.push(pathname)}
                  className="rounded-full border border-neutral-200 px-5 py-2 text-sm text-neutral-600 transition-colors hover:border-neutral-300 hover:text-black"
                >
                  清除筛选条件
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
