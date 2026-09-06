"use client";

import { Label } from "components/label";
import { ProjectCardProps } from "components/project/project-card";
import { useProjectDetail } from "./project-detail-context";

/** 首页热门联采：横向跑马灯轮播（复制 3 份实现无缝循环）。 */
export function ProjectCarousel({
  projects,
}: {
  projects: ProjectCardProps[];
}) {
  const { openProject } = useProjectDetail();
  const items = [...projects, ...projects, ...projects];

  return (
    <section className="py-8">
      <h2 className="text-xl font-bold tracking-tight sm:text-2xl">
        热门联采
      </h2>
      <p className="mt-1 text-sm text-neutral-500">大家都在支持的项目</p>
      <div className="no-scrollbar -mx-4 mt-5 overflow-hidden px-4 sm:mx-0 sm:px-0">
        <ul className="flex animate-carousel gap-4 hover:[animation-play-state:paused]">
          {items.map((project, i) => (
            <li
              key={`${project.id}-${i}`}
              className="relative aspect-square h-[30vh] max-h-[275px] w-2/3 max-w-[475px] flex-none md:w-1/3"
            >
              <button
                type="button"
                onClick={() => openProject(project)}
                className="group relative block h-full w-full"
                aria-label={`查看 ${project.title} 详情`}
              >
                <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-xl border border-neutral-200 bg-white transition-all duration-300 group-hover:border-neutral-300 group-hover:shadow-lg group-hover:shadow-neutral-900/5">
                  <div
                    className="h-full w-full transition-transform duration-300 ease-in-out group-hover:scale-105"
                    style={{ background: project.image }}
                  />
                </div>
                <Label
                  title={project.title}
                  amountCents={project.raisedCents}
                />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
