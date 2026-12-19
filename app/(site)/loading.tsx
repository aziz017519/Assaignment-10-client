import { Skeleton, CardSkeletonGrid } from "@/components/ui/skeleton";

/** Site navigation is already rendered by the (site) layout. */
export default function SiteLoading() {
  return (
    <div className="container-page py-14" aria-busy="true" aria-label="Loading page">
      <Skeleton className="h-11 w-2/3 max-w-lg" />
      <Skeleton className="mt-4 h-5 w-full max-w-xl" />
      <Skeleton className="mt-2 h-5 w-4/5 max-w-lg" />
      <div className="mt-10">
        <CardSkeletonGrid count={6} />
      </div>
    </div>
  );
}
