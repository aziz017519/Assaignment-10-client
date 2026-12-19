"use client";

import { use } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { api } from "@/lib/api";
import { endpoints } from "@/lib/endpoints";
import { unwrapOne, type Package } from "@/lib/types";
import { PackageForm } from "@/components/manager/package-form";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";

export default function EditPackagePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);

  const { data: pkg, isLoading, isError } = useQuery({
    queryKey: ["packages", "detail", id],
    queryFn: () =>
      api.get(endpoints.packages.detail(id)).then((res) => unwrapOne<Package>(res)),
  });

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <Link
        href="/dashboard/manager/packages"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-burgundy-700 hover:underline"
      >
        <ArrowLeft className="size-4" aria-hidden />
        My packages
      </Link>

      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-8 w-56" />
          <Skeleton className="h-96 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      ) : isError || !pkg ? (
        <EmptyState
          title="Package not found"
          description="It may have been deleted, or you don't own it."
          actionLabel="Back to my packages"
          actionHref="/dashboard/manager/packages"
        />
      ) : (
        <>
          <div>
            <h1 className="font-display text-2xl font-semibold text-ink-900">
              Edit “{pkg.name}”
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Changes go live as soon as you save.
            </p>
          </div>
          <PackageForm key={pkg.id ?? pkg._id} mode="edit" initial={pkg} />
        </>
      )}
    </div>
  );
}
