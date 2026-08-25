import { cn } from "lib/utils";

/** 基础骨架块（shadcn 风格 pulse）。 */
export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-md bg-neutral-100",
        className,
      )}
    />
  );
}

/* ---------- 项目卡片 ---------- */

export function ProjectCardSkeleton() {
  return (
    <div className="block" aria-hidden="true">
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-neutral-200 bg-white">
        <Skeleton className="h-full w-full rounded-none" />
        <Skeleton className="absolute left-3 top-3 h-6 w-14 rounded-full" />
        <div className="absolute bottom-0 left-0 flex w-full px-4 pb-4">
          <Skeleton className="h-9 w-full max-w-[230px] rounded-full" />
        </div>
      </div>
      <div className="mt-3">
        <div className="flex items-center justify-between">
          <Skeleton className="h-3 w-16" />
          <Skeleton className="h-3 w-28" />
        </div>
        <Skeleton className="mt-2.5 h-1.5 w-full rounded-full" />
      </div>
    </div>
  );
}

export function ProjectGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <ul className="mt-6 grid grid-flow-row grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <li key={i}>
          <ProjectCardSkeleton />
        </li>
      ))}
    </ul>
  );
}

/* ---------- Hero 三宫格 ---------- */

function HeroTileSkeleton({ size }: { size: "full" | "half" }) {
  return (
    <div
      className={
        size === "full"
          ? "md:col-span-4 md:row-span-2"
          : "md:col-span-2 md:row-span-1"
      }
      aria-hidden="true"
    >
      <div className="relative block aspect-square h-full w-full overflow-hidden rounded-xl border border-neutral-200 bg-white">
        <Skeleton className="h-full w-full rounded-none" />
        <div
          className={cn(
            "absolute bottom-0 left-0 flex w-full px-4 pb-4",
            size === "full" && "lg:px-20 lg:pb-[35%]",
          )}
        >
          <Skeleton
            className={cn(
              "h-9 rounded-full",
              size === "full" ? "w-full max-w-xs" : "w-full max-w-[200px]",
            )}
          />
        </div>
      </div>
    </div>
  );
}

export function HeroGridSkeleton() {
  return (
    <div className="grid gap-4 pb-4 pt-4 md:grid-cols-6 md:grid-rows-2">
      <HeroTileSkeleton size="full" />
      <HeroTileSkeleton size="half" />
      <HeroTileSkeleton size="half" />
    </div>
  );
}

/* ---------- 分类胶囊 + 精选区 ---------- */

export function CategoryPillsSkeleton() {
  return (
    <div className="mt-5 flex items-center gap-2">
      {Array.from({ length: 5 }).map((_, i) => (
        <Skeleton key={i} className="h-8 w-16 rounded-full" />
      ))}
    </div>
  );
}

export function ProjectSectionsSkeleton() {
  return (
    <section className="py-8" aria-hidden="true">
      <Skeleton className="h-7 w-44" />
      <Skeleton className="mt-2 h-4 w-64" />
      <CategoryPillsSkeleton />
      <ProjectGridSkeleton count={3} />
    </section>
  );
}

/* ---------- 跑马灯 ---------- */

export function CarouselSkeleton() {
  return (
    <section className="py-8" aria-hidden="true">
      <Skeleton className="h-7 w-32" />
      <div className="mt-5 flex gap-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className="relative aspect-square h-[30vh] max-h-[275px] w-2/3 max-w-[475px] flex-none overflow-hidden rounded-xl border border-neutral-200 bg-white md:w-1/3"
          >
            <Skeleton className="h-full w-full rounded-none" />
            <div className="absolute bottom-0 left-0 flex w-full px-4 pb-4">
              <Skeleton className="h-9 w-full max-w-[200px] rounded-full" />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ---------- 项目列表页 ---------- */

export function ExplorerSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6" aria-hidden="true">
      <Skeleton className="h-9 w-40" />
      <Skeleton className="mt-2 h-4 w-64" />
      <div className="mt-6 flex flex-col gap-3 md:flex-row md:items-center">
        <Skeleton className="h-11 flex-1 rounded-lg" />
        <div className="flex items-center gap-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-8 w-16 rounded-full" />
          ))}
          <Skeleton className="h-8 w-20 rounded-full" />
        </div>
      </div>
      <ProjectGridSkeleton count={6} />
    </div>
  );
}

/* ---------- 计划详情页 ---------- */

export function DetailSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6" aria-hidden="true">
      <Skeleton className="h-4 w-48" />
      <div className="mt-4 grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Skeleton className="aspect-[16/9] w-full rounded-lg" />
          <Skeleton className="mt-6 h-4 w-24" />
          <Skeleton className="mt-3 h-9 w-3/4" />
          <Skeleton className="mt-3 h-4 w-full" />
          <Skeleton className="mt-2 h-4 w-2/3" />
          <Skeleton className="mt-8 h-64 w-full rounded-lg" />
        </div>
        <div className="lg:col-span-1">
          <JoinCardSkeleton />
        </div>
      </div>
    </div>
  );
}

export function JoinCardSkeleton() {
  return (
    <div className="rounded-lg border border-neutral-200 bg-white p-6" aria-hidden="true">
      <Skeleton className="h-4 w-16" />
      <Skeleton className="mt-2 h-8 w-40" />
      <Skeleton className="mt-4 h-1.5 w-full rounded-full" />
      <div className="mt-3 flex justify-between">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-3 w-20" />
        <Skeleton className="h-3 w-16" />
      </div>
      <Skeleton className="mt-6 h-10 w-full rounded-full" />
      <div className="mt-4 space-y-2">
        <Skeleton className="h-12 w-full rounded-lg" />
        <Skeleton className="h-12 w-full rounded-lg" />
      </div>
      <Skeleton className="mt-5 h-9 w-full rounded-lg" />
    </div>
  );
}

/* ---------- 个人中心 ---------- */

export function TabsListSkeleton() {
  return (
    <div aria-hidden="true">
      <div className="flex gap-1 border-b border-neutral-200">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-9 w-20 rounded-md" />
        ))}
      </div>
      <div className="mt-6 space-y-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-20 w-full rounded-lg" />
        ))}
      </div>
    </div>
  );
}

/* ---------- 发起计划表单 ---------- */

export function FormSkeleton() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6" aria-hidden="true">
      <Skeleton className="h-9 w-56" />
      <Skeleton className="mt-2 h-4 w-2/3" />
      <div className="grid gap-x-10 gap-y-10 lg:grid-cols-2">
        {Array.from({ length: 4 }).map((_, s) => (
          <div key={s} className="mt-8">
            <Skeleton className="h-5 w-40" />
            <div className="mt-4 space-y-5 rounded-xl border border-neutral-200 bg-white p-6">
              <Skeleton className="h-10 w-full rounded-lg" />
              <Skeleton className="h-10 w-full rounded-lg" />
            </div>
          </div>
        ))}
      </div>
      <Skeleton className="mt-10 h-12 w-full rounded-lg" />
    </div>
  );
}

/* ---------- 合同页 ---------- */

export function ContractSkeleton() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6" aria-hidden="true">
      <Skeleton className="h-12 w-full rounded-md" />
      <div className="mt-6 rounded-lg border border-neutral-200 bg-white p-8 sm:p-10">
        <Skeleton className="mx-auto h-7 w-48" />
        <Skeleton className="mx-auto mt-2 h-4 w-40" />
        <div className="mt-8 space-y-4 border-t border-neutral-100 pt-8">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-5 w-full" />
          ))}
        </div>
        <div className="mt-12 grid grid-cols-2 gap-8">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
        </div>
      </div>
      <div className="mt-6 flex gap-3">
        <Skeleton className="h-11 w-40 rounded-lg" />
        <Skeleton className="h-11 w-28 rounded-lg" />
      </div>
    </div>
  );
}

/* ---------- 后台 ---------- */

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-neutral-200 bg-white shadow-sm" aria-hidden="true">
      <div className="border-b border-neutral-200 bg-neutral-50/80 px-4 py-3">
        <div className="flex gap-8">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-3 w-16" />
          ))}
        </div>
      </div>
      <div className="divide-y divide-neutral-100">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="flex items-center gap-8 px-4 py-3.5">
            <Skeleton className="h-3 w-16" />
            <Skeleton className="h-3 w-32" />
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-3 w-16" />
            <Skeleton className="h-5 w-14 rounded-full" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminDashboardSkeleton() {
  return (
    <div aria-hidden="true">
      <Skeleton className="h-8 w-40" />
      <Skeleton className="mt-2 h-4 w-56" />
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-28 rounded-lg" />
        ))}
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Skeleton className="h-80 rounded-lg lg:col-span-2" />
        <Skeleton className="h-80 rounded-lg" />
      </div>
    </div>
  );
}

/* ---------- 产品库 ---------- */

/** 产品库页骨架：与产品库页面结构对齐的加载占位。 */
export function PageSkeleton() {
  return (
    <div aria-hidden className="mx-auto w-full max-w-[1400px] px-4 py-6 sm:px-6">
      <Skeleton className="h-8 w-40" />
      <Skeleton className="mt-2 h-4 w-80" />
      <div className="mt-4 grid grid-cols-2 gap-3 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-28 w-full rounded-xl" />
        ))}
      </div>
      <div className="mt-6 flex gap-6">
        <Skeleton className="hidden w-52 shrink-0 md:block" />
        <div className="min-w-0 flex-1">
          <Skeleton className="h-10 w-full rounded-lg" />
          <div className="mt-4 space-y-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-16 w-full rounded-xl" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
