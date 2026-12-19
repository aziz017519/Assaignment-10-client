import { Skeleton } from "@/components/ui/skeleton";

/** Auth pages: centered card skeleton. */
export default function AuthLoading() {
  return (
    <div
      className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-12"
      aria-busy="true"
      aria-label="Loading"
    >
      <div className="w-full max-w-md space-y-4 rounded-xl border border-border bg-card p-6 shadow-soft sm:p-8">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-11 w-full" />
        <Skeleton className="h-11 w-full" />
        <Skeleton className="h-11 w-full" />
        <Skeleton className="h-5 w-32" />
      </div>
    </div>
  );
}
