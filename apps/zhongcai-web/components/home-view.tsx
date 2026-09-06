"use client";

import { HeroGrid } from "components/project/hero-grid";
import { ProjectCarousel } from "components/project/project-carousel";
import { ProjectSections } from "components/project/project-sections";
import { CarouselSkeleton, HeroGridSkeleton, ProjectSectionsSkeleton } from "components/skeletons";
import { useSiteData } from "lib/use-site-data";
import Link from "next/link";
import { useMemo } from "react";
import { toProjectCards } from "./project/plan-cards";

/** 首页（数据驱动）：加载中渲染骨架，数据到位后渲染 Hero/精选/热门联采 + 发起 CTA。 */
export function HomeView() {
  const data = useSiteData();

  const projects = useMemo(
    () => (data ? toProjectCards(data.plans) : []),
    [data],
  );

  if (!data) {
    return (
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <HeroGridSkeleton />
        <ProjectSectionsSkeleton />
        <CarouselSkeleton />
      </div>
    );
  }

  return (
    <div className="animate-fadeIn">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <HeroGrid projects={projects} />
        <ProjectSections projects={projects} />
        <ProjectCarousel projects={projects} />

        {/* 发起 CTA 横幅 */}
        <section className="pb-12 pt-8">
          <div className="relative overflow-hidden rounded-xl border border-neutral-200 p-8">
            <div
              className="absolute inset-0 opacity-[0.06]"
              style={{
                background: "linear-gradient(120deg,#3b82f6,#8b5cf6,#ec4899)",
              }}
            />
            <div className="relative flex flex-col items-center justify-between gap-6 text-center md:flex-row md:text-left">
              <div>
                <h2 className="text-2xl font-bold tracking-tight">
                  有好的采购想法？
                  <span className="gradient-text">发起一个联采计划</span>
                </h2>
                <p className="mt-2 text-sm text-neutral-500">
                  价格锁定 · 资金托管 · 失败退款，让采购更放心
                </p>
              </div>
              <Link
                href="/projects/new"
                className="gradient-bg flex-none rounded-lg px-8 py-3 text-sm font-medium text-white transition-all hover:opacity-90 active:scale-95"
              >
                发起计划 →
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
