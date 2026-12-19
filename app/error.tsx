"use client";

import { useEffect } from "react";
import Link from "next/link";
import { TriangleAlert, RefreshCw, Home } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";

/**
 * Route error boundary — catches render/data errors below the root layout
 * and offers a friendly recovery path.
 */
export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Surface the failure for debugging without crashing the UI.
    console.error("[CaterPro] route error:", error);
  }, [error]);

  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center bg-cream-50 px-6 py-20 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-destructive">
        <TriangleAlert className="h-8 w-8" aria-hidden />
      </div>
      <h1 className="mt-5 font-display text-3xl text-ink-900">
        Something went wrong in the kitchen
      </h1>
      <p className="mt-3 max-w-md text-muted-foreground">
        We couldn&apos;t finish plating this page. Try again, or head back home —
        everything else is still cooking.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={reset}
          className={buttonVariants({ size: "lg" })}
        >
          <RefreshCw className="h-4 w-4" /> Try again
        </button>
        <Link href="/" className={buttonVariants({ variant: "outline", size: "lg" })}>
          <Home className="h-4 w-4" /> Back to Home
        </Link>
      </div>
    </div>
  );
}
