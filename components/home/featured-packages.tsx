"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import { api } from "@/lib/api";
import { endpoints } from "@/lib/endpoints";
import { unwrapList, type Package } from "@/lib/types";
import { PackageCard } from "@/components/packages/package-card";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";

function CardSkeleton() {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      <Skeleton className="aspect-[4/3] w-full" />
      <div className="space-y-3 p-5">
        <Skeleton className="h-5 w-2/3" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="mt-4 h-4 w-1/2" />
        <Skeleton className="h-9 w-full" />
      </div>
    </div>
  );
}

export function FeaturedPackages() {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["packages", "featured"],
    queryFn: () =>
      api
        .get(endpoints.packages.featured)
        .then((res) => unwrapList<Package>(res).items),
  });

  const packages = (data ?? []).slice(0, 3);

  return (
    <section className="bg-cream-100 py-16 sm:py-20">
      <div className="container-page">
        <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="eyebrow">Featured</span>
            <h2 className="display-heading mt-4">
              Handpicked catering packages
            </h2>
            <p className="mt-3 max-w-xl text-ink-700">
              Our most-loved menus, crafted by verified caterers for weddings,
              corporate lunches and everything in between.
            </p>
          </div>
          <Button asChild variant="outline" className="shrink-0">
            <Link href="/packages">View all services</Link>
          </Button>
        </div>

        {isLoading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
          </div>
        ) : isError ? (
          <EmptyState
            icon={AlertTriangle}
            title="Couldn't load featured packages"
            description="The request to the server failed. Check your connection and try again."
            actionLabel="Try again"
            onAction={() => refetch()}
          />
        ) : packages.length === 0 ? (
          <EmptyState
            title="No featured packages yet"
            description="Check back soon — new packages are added every week."
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {packages.map((pkg) => (
              <PackageCard key={pkg.id ?? pkg._id} pkg={pkg} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
