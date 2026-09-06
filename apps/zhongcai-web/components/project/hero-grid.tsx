"use client";

import { Label } from "components/label";
import { ProjectCardProps } from "components/project/project-card";
import { useProjectDetail } from "./project-detail-context";

/** Hero 大卡（三宫格主图，Label 居中） */
function HeroTile({
  project,
  size,
}: {
  project: ProjectCardProps;
  size: "full" | "half";
}) {
  const { openProject } = useProjectDetail();
  return (
    <div
      className={
        size === "full"
          ? "md:col-span-4 md:row-span-2"
          : "md:col-span-2 md:row-span-1"
      }
    >
      <button
        type="button"
        onClick={() => openProject(project)}
        className="group relative block aspect-square h-full w-full"
        aria-label={`查看 ${project.title} 详情`}
      >
        <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-xl border border-neutral-200 bg-white transition-all duration-300 group-hover:border-neutral-300 group-hover:shadow-lg group-hover:shadow-neutral-900/5">
          {/* 骨架阶段用渐变占位；接入数据后替换为 <Image> */}
          <div
            className="h-full w-full transition-transform duration-300 ease-in-out group-hover:scale-105"
            style={{ background: project.image }}
          />
        </div>
        <Label
          title={project.title}
          amountCents={project.raisedCents}
          position={size === "full" ? "center" : "bottom"}
        />
      </button>
    </div>
  );
}

/** 首页 Hero：三宫格（1 大 + 2 小），参考 nextjs-commerce ThreeItemGrid。 */
export function HeroGrid({ projects }: { projects: ProjectCardProps[] }) {
  const [first, second, third] = projects;
  if (!first || !second || !third) return null;
  return (
    <section className="grid gap-4 pb-4 pt-4 md:grid-cols-6 md:grid-rows-2">
      <HeroTile size="full" project={first} />
      <HeroTile size="half" project={second} />
      <HeroTile size="half" project={third} />
    </section>
  );
}
