"use client";

import { ProjectCard, ProjectCardProps } from "components/project/project-card";
import { cn } from "lib/utils";
import { useMemo, useState } from "react";

/** 首页精选区：分类胶囊过滤 + 项目网格（客户端交互）。分类由数据推导。 */
export function ProjectSections({
  projects,
}: {
  projects: ProjectCardProps[];
}) {
  const [category, setCategory] = useState("全部");

  const categories = useMemo(
    () => ["全部", ...new Set(projects.map((p) => p.category))],
    [projects],
  );

  const filtered =
    category === "全部"
      ? projects
      : projects.filter((p) => p.category === category);

  return (
    <section className="py-8">
      <div className="flex items-end justify-between">
        <div>
          <h2 className="text-xl font-bold tracking-tight sm:text-2xl">
            精选联采项目
          </h2>
          <p className="mt-1 text-sm text-neutral-500">
            价格锁定，集合采购，一起把好物买便宜
          </p>
        </div>
        <a
          href="/projects"
          className="hidden text-sm text-neutral-500 underline-offset-4 transition-colors hover:text-black hover:underline sm:block"
        >
          查看全部 →
        </a>
      </div>

      {/* 分类胶囊 */}
      <div className="no-scrollbar -mx-4 mt-5 flex items-center gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
        {categories.map((cat) => {
          const active = category === cat;
          return (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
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

      {/* 项目网格：切换分类时重新触发 fadeIn */}
      <ul
        key={category}
        className="mt-6 grid grid-flow-row grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
      >
        {filtered.map((project) => (
          <li key={project.id}>
            <ProjectCard project={project} />
          </li>
        ))}
      </ul>

      {/* 空态 */}
      {filtered.length === 0 && (
        <p className="mt-10 text-center text-sm text-neutral-400">
          该分类暂无项目，敬请期待
        </p>
      )}
    </section>
  );
}
