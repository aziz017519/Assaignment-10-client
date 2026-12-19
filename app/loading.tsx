import { Skeleton } from "@/components/ui/skeleton";
import { CaterProMark } from "@/components/icons";

/** Default route-level loading state (skeletons, no layout shift). */
export default function RootLoading() {
  return (
    <div className="flex min-h-screen flex-col bg-cream-50">
      <header className="sticky top-0 z-40 border-b border-border bg-cream-50/90 backdrop-blur">
        <div className="container-page flex h-16 items-center justify-between">
          <div className="flex items-center gap-2.5">
            <CaterProMark className="h-9 w-9" />
            <Skeleton className="h-6 w-28 bg-cream-300" />
          </div>
          <div className="hidden items-center gap-3 lg:flex">
            <Skeleton className="h-4 w-16 bg-cream-300" />
            <Skeleton className="h-4 w-24 bg-cream-300" />
            <Skeleton className="h-4 w-20 bg-cream-300" />
            <Skeleton className="h-4 w-20 bg-cream-300" />
          </div>
          <Skeleton className="h-9 w-36 rounded-lg bg-cream-300" />
        </div>
      </header>

      <main className="container-page flex-1 py-14">
        <Skeleton className="h-10 w-2/3 max-w-lg bg-cream-300" />
        <Skeleton className="mt-4 h-5 w-full max-w-xl bg-cream-300" />
        <Skeleton className="mt-2 h-5 w-4/5 max-w-lg bg-cream-300" />
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="overflow-hidden rounded-xl border border-border bg-card"
            >
              <Skeleton className="aspect-[4/3] w-full rounded-none bg-cream-300" />
              <div className="space-y-3 p-5">
                <Skeleton className="h-4 w-24 bg-cream-300" />
                <Skeleton className="h-6 w-3/4 bg-cream-300" />
                <Skeleton className="h-4 w-full bg-cream-300" />
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
