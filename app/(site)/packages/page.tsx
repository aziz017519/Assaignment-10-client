import { Suspense } from "react";
import { PackagesBrowser } from "@/components/packages/packages-browser";
import { CardSkeletonGrid } from "@/components/ui/skeleton";

export const metadata = {
  title: "Catering Services",
  description:
    "Browse and filter catering packages by category, price per person and rating — weddings, corporate events, birthdays and more.",
};

function BrowserFallback() {
  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-border bg-card p-4 shadow-soft sm:p-5">
        <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_auto]">
          <div className="h-10 w-full rounded-lg bg-cream-200" />
          <div className="flex gap-2">
            <div className="h-10 w-40 rounded-lg bg-cream-200" />
            <div className="h-10 w-40 rounded-lg bg-cream-200" />
          </div>
        </div>
        <div className="mt-3 flex gap-3">
          <div className="h-9 w-24 rounded-lg bg-cream-200" />
          <div className="h-9 w-24 rounded-lg bg-cream-200" />
        </div>
      </div>
      <CardSkeletonGrid count={6} />
    </div>
  );
}

export default function PackagesPage() {
  return (
    <div className="section">
      <div className="container-page">
        <header className="mb-8 max-w-2xl">
          <span className="eyebrow">Our services</span>
          <h1 className="display-heading mt-4">Catering services & packages</h1>
          <p className="prose-quiet mt-3">
            Search, compare and book from verified catering partners. Every
            price shown is per person — your estimated total appears before you
            confirm anything.
          </p>
        </header>

        <Suspense fallback={<BrowserFallback />}>
          <PackagesBrowser />
        </Suspense>
      </div>
    </div>
  );
}
