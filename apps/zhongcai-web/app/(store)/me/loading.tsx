import { Skeleton, TabsListSkeleton } from "components/skeletons";

export default function Loading() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="flex items-center gap-4">
        <Skeleton className="h-14 w-14 rounded-full" />
        <div>
          <Skeleton className="h-8 w-32" />
          <Skeleton className="mt-2 h-4 w-48" />
        </div>
      </div>
      <div className="mt-8">
        <TabsListSkeleton />
      </div>
    </div>
  );
}
