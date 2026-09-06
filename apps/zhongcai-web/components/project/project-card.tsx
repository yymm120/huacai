"use client";

import { Label } from "components/label";
import { cn, formatPercent } from "lib/utils";
import { useProjectDetail } from "./project-detail-context";

export type PlanStatus = "募集中" | "已达标" | "已截止" | "生产中";

export interface ProjectCardProps {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  raisedCents: number;
  goalCents: number;
  unitPriceCents: number;
  /** 最低联采数量（件）：参与者单笔最少认购件数。 */
  minQty: number;
  backers: number;
  daysLeft: number;
  category: string;
  status: PlanStatus;
  /** 供应商/工厂信息（平台核实后展示）。 */
  supplier?: {
    name: string;
    contactPerson: string;
    phone: string;
    verified: boolean;
  };
}

/** shadcn 风格状态胶囊（柔和底色）。 */
const STATUS_STYLE: Record<PlanStatus, string> = {
  募集中: "bg-violet-50 text-violet-700",
  已达标: "bg-emerald-50 text-emerald-700",
  已截止: "bg-neutral-100 text-neutral-500",
  生产中: "bg-amber-50 text-amber-700",
};

export function ProjectCard({ project }: { project: ProjectCardProps }) {
  const { openProject } = useProjectDetail();
  const percent = formatPercent(project.raisedCents, project.goalCents);
  return (
    <button
      type="button"
      onClick={() => openProject(project)}
      className="group block w-full animate-fadeIn text-left"
      aria-label={`查看 ${project.title} 详情`}
    >
      <div className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-xl border border-neutral-200 bg-white transition-all duration-300 group-hover:border-neutral-300 group-hover:shadow-lg group-hover:shadow-neutral-900/5">
        {/* 骨架阶段用渐变占位；接入数据后替换为 <Image> */}
        <div
          className="h-full w-full object-contain transition-transform duration-300 ease-in-out group-hover:scale-105"
          style={{ background: project.image }}
        />
        <span
          className={cn(
            "absolute left-3 top-3 rounded-full px-2.5 py-0.5 text-xs font-medium backdrop-blur-sm",
            STATUS_STYLE[project.status],
          )}
        >
          {project.status}
        </span>
        <Label title={project.title} amountCents={project.raisedCents} />
      </div>
      <div className="mt-3">
        <div className="flex items-center justify-between text-xs text-neutral-500">
          <span>{project.category}</span>
          <span>
            {project.backers} 人支持 · 剩余 {project.daysLeft} 天
          </span>
        </div>
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-neutral-100">
          <div
            className="gradient-bg h-full rounded-full transition-[width] duration-500 ease-out"
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>
    </button>
  );
}
