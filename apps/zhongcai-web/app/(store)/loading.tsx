import {
  CarouselSkeleton,
  HeroGridSkeleton,
  ProjectSectionsSkeleton,
} from "components/skeletons";

export default function Loading() {
  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6">
      <HeroGridSkeleton />
      <ProjectSectionsSkeleton />
      <CarouselSkeleton />
    </div>
  );
}
