"use client";

import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, Package, Search, Sparkles } from "lucide-react";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import { endpoints } from "@/lib/endpoints";
import { unwrapPaginated, type Package as PackageType } from "@/lib/types";
import { formatCurrency, fallbackImage } from "@/lib/utils";
import { Badge, StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/ui/empty-state";
import { TableSkeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const QUERY_KEY = ["admin", "packages"];

export default function AdminPackagesPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: QUERY_KEY,
    queryFn: () =>
      api
        .get(endpoints.packages.admin("?limit=100"))
        .then((res) => unwrapPaginated<PackageType>(res, 1, 100)),
    retry: 1,
  });

  const toggleFeatured = useMutation({
    mutationFn: (pkg: PackageType) =>
      api.patch(endpoints.packages.update(pkg.id ?? pkg._id ?? ""), {
        featured: !(pkg.featured ?? pkg.isFeatured),
      }),
    onSuccess: (_res, pkg) => {
      toast.success(
        (pkg.featured ?? pkg.isFeatured)
          ? `Removed "${pkg.name}" from featured`
          : `Featured "${pkg.name}" on the home page`,
      );
      void queryClient.invalidateQueries({ queryKey: QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: ["packages", "featured"] });
    },
    onError: () => toast.error("Couldn't update the featured flag"),
  });

  const packages = useMemo(() => {
    const items = data?.items ?? [];
    const needle = search.trim().toLowerCase();
    if (!needle) return items;
    return items.filter(
      (pkg) =>
        pkg.name.toLowerCase().includes(needle) ||
        (pkg.categoryName ?? "").toLowerCase().includes(needle),
    );
  }, [data, search]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-xs">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-400"
            aria-hidden
          />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search packages…"
            aria-label="Search packages"
            className="pl-9"
          />
        </div>
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {isLoading
            ? "Loading packages…"
            : `${packages.length} package${packages.length === 1 ? "" : "s"}`}
        </p>
      </div>

      {isLoading ? (
        <TableSkeleton rows={6} cols={6} />
      ) : isError ? (
        <EmptyState
          icon={AlertTriangle}
          title="Couldn't load packages"
          description="The request to the server failed. Check your connection and try again."
          actionLabel="Try again"
          onAction={() => refetch()}
        />
      ) : packages.length === 0 ? (
        <EmptyState
          icon={Package}
          title={search ? "No packages match" : "No packages yet"}
          description={
            search
              ? "Try another name or category."
              : "Packages created by catering partners will appear here."
          }
        />
      ) : (
        <div className="rounded-xl border border-border bg-card shadow-soft">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Package</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Per person</TableHead>
                <TableHead>Min guests</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Featured</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {packages.map((pkg) => {
                const featured = pkg.featured ?? pkg.isFeatured ?? false;
                return (
                  <TableRow key={pkg.id ?? pkg._id}>
                    <TableCell>
                      <span className="flex items-center gap-3">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={
                            pkg.images?.[0] ||
                            pkg.image ||
                            fallbackImage(pkg.name)
                          }
                          alt=""
                          className="size-10 shrink-0 rounded-lg object-cover"
                        />
                        <span className="min-w-0">
                          <span className="block truncate font-semibold text-ink-900">
                            {pkg.name}
                          </span>
                        </span>
                      </span>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {pkg.categoryName ?? "—"}
                    </TableCell>
                    <TableCell className="whitespace-nowrap font-semibold text-ink-900">
                      {formatCurrency(pkg.pricePerPerson)}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {pkg.minGuests}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={pkg.status ?? "published"} />
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant={featured ? "default" : "outline"}
                        size="sm"
                        aria-pressed={featured}
                        disabled={toggleFeatured.isPending}
                        onClick={() => toggleFeatured.mutate(pkg)}
                        className={cn(
                          featured && "bg-saffron-500 text-ink-950 hover:bg-saffron-600",
                        )}
                      >
                        <Sparkles
                          className={cn("mr-1.5 size-3.5", featured && "fill-current")}
                          aria-hidden
                        />
                        {featured ? "Featured" : "Feature"}
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}

      <p className="text-xs text-muted-foreground">
        Featured packages appear in the home page&apos;s &quot;Featured&quot;
        section, ranked by booking count.{" "}
        <Badge variant="accent" className="align-middle">
          {data?.items.filter((p) => p.featured ?? p.isFeatured).length ?? 0} featured
        </Badge>
      </p>
    </div>
  );
}
