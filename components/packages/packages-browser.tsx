"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Search, X, SlidersHorizontal, SearchX, AlertTriangle } from "lucide-react";
import { api, buildQuery } from "@/lib/api";
import { endpoints } from "@/lib/endpoints";
import { unwrapList, unwrapPaginated, type Category, type Package } from "@/lib/types";
import { PackageCard } from "@/components/packages/package-card";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { EmptyState } from "@/components/ui/empty-state";
import { CardSkeletonGrid } from "@/components/ui/skeleton";
import { Pagination } from "@/components/ui/pagination";

const PAGE_SIZE = 12;

// Values must match the server's listQuerySchema enum exactly
// (packages/schemas.js -> ["price_asc","price_desc","newest","oldest"]),
// which service.js maps in sortMap. Hyphenated spellings like "price-desc"
// are rejected with 400 and blank the whole catalogue.
const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
] as const;

type SortKey = (typeof SORT_OPTIONS)[number]["value"];

function useDebouncedValue<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}

/**
 * Backend-driven catalogue: every filter lives in the URL so results are
 * shareable, back/forward friendly and restored on refresh.
 */
export function PackagesBrowser() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  // --- URL state -----------------------------------------------------------
  const q = params.get("q") ?? "";
  const category = params.get("category") ?? "";
  const minPrice = params.get("min") ?? "";
  const maxPrice = params.get("max") ?? "";
  const sort = (params.get("sort") ?? "newest") as SortKey;
  const page = Math.max(1, Number(params.get("page") ?? 1) || 1);

  /** Patch query params; `null` removes a key. Filters replace, pages push. */
  const updateParams = useCallback(
    (patch: Record<string, string | null>, mode: "push" | "replace" = "replace") => {
      const next = new URLSearchParams(params.toString());
      Object.entries(patch).forEach(([key, value]) => {
        if (value === null || value === "") next.delete(key);
        else next.set(key, value);
      });
      const qs = next.toString();
      router[mode](qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [params, pathname, router],
  );

  // --- Local (debounced) search box ---------------------------------------
  const [search, setSearch] = useState(q);
  const debouncedSearch = useDebouncedValue(search, 400);

  // Keep the box in sync when navigation changes the URL (back/forward, chips).
  useEffect(() => {
    setSearch(q);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  useEffect(() => {
    if (debouncedSearch === q) return;
    updateParams({ q: debouncedSearch.trim() || null, page: null });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  // --- Local (debounced) price range ---------------------------------------
  const [min, setMin] = useState(minPrice);
  const [max, setMax] = useState(maxPrice);
  const debouncedMin = useDebouncedValue(min, 500);
  const debouncedMax = useDebouncedValue(max, 500);

  useEffect(() => {
    setMin(minPrice);
    setMax(maxPrice);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [minPrice, maxPrice]);

  useEffect(() => {
    if (debouncedMin === minPrice && debouncedMax === maxPrice) return;
    updateParams({
      min: debouncedMin.trim() || null,
      max: debouncedMax.trim() || null,
      page: null,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedMin, debouncedMax]);

  // --- Categories (for the filter dropdown) --------------------------------
  const { data: categories } = useQuery({
    queryKey: ["categories"],
    queryFn: () =>
      api
        .get(endpoints.categories.list())
        .then((res) => unwrapList<Category>(res).items),
    staleTime: 5 * 60 * 1000,
  });

  // --- Results -------------------------------------------------------------
  const queryArgs = useMemo(
    () => ({
      search: q || undefined,
      category: category || undefined,
      minPrice: minPrice || undefined,
      maxPrice: maxPrice || undefined,
      sort,
      page,
      limit: PAGE_SIZE,
    }),
    [q, category, minPrice, maxPrice, sort, page],
  );

  const { data, isLoading, isFetching, isError, refetch } = useQuery({
    queryKey: ["packages", "browse", queryArgs],
    queryFn: () =>
      api
        .get(endpoints.packages.list(buildQuery(queryArgs)))
        .then((res) => unwrapPaginated<Package>(res, page, PAGE_SIZE)),
    placeholderData: keepPreviousData,
  });

  const items = data?.items ?? [];
  const totalPages = data?.totalPages ?? 1;
  const total = data?.total ?? 0;

  const hasFilters = Boolean(q || category || minPrice || maxPrice || sort !== "newest");

  const clearFilters = () => {
    setSearch("");
    setMin("");
    setMax("");
    router.replace(pathname, { scroll: false });
  };

  const setFilter = (key: string, value: string | null) =>
    updateParams({ [key]: value, page: null });

  return (
    <div className="space-y-6">
      {/* --- Toolbar ------------------------------------------------------- */}
      <div className="rounded-xl border border-border bg-card p-4 shadow-soft sm:p-5">
        <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_auto]">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-400"
              aria-hidden
            />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search packages, menus or caterers…"
              aria-label="Search packages"
              className="pl-9"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* The sized wrapper doubles as the chevron's positioning context:
                Select keeps `relative w-full` internally, so the arrow sits on
                the select's own right edge instead of the toolbar's far edge. */}
            <div className="min-w-[10rem] flex-1 lg:flex-none">
              <Select
                value={category}
                onChange={(event) => setFilter("category", event.target.value)}
                aria-label="Filter by category"
                className="w-full"
              >
                <option value="">All categories</option>
                {(categories ?? []).map((item) => (
                  <option key={item.id} value={item.name.toLowerCase()}>
                    {item.name}
                  </option>
                ))}
              </Select>
            </div>

            <div className="min-w-[10rem] flex-1 lg:flex-none">
              <Select
                value={sort}
                onChange={(event) => setFilter("sort", event.target.value)}
                aria-label="Sort packages"
                className="w-full"
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Select>
            </div>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-ink-400">
            <SlidersHorizontal className="size-3.5" aria-hidden />
            Price per person
          </span>
          <label className="flex items-center gap-2 text-sm text-ink-700">
            <Input
              type="number"
              min={0}
              inputMode="numeric"
              value={min}
              onChange={(event) => setMin(event.target.value)}
              placeholder="Min"
              aria-label="Minimum price per person"
              className="h-9 w-24"
            />
            <span aria-hidden>—</span>
            <Input
              type="number"
              min={0}
              inputMode="numeric"
              value={max}
              onChange={(event) => setMax(event.target.value)}
              placeholder="Max"
              aria-label="Maximum price per person"
              className="h-9 w-24"
            />
          </label>

          {hasFilters ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={clearFilters}
              className="ml-auto text-burgundy-700"
            >
              <X className="mr-1.5 size-3.5" aria-hidden />
              Clear filters
            </Button>
          ) : null}
        </div>
      </div>

      {/* --- Result meta --------------------------------------------------- */}
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {isLoading ? (
            "Loading packages…"
          ) : (
            <>
              <span className="font-semibold text-ink-900">{total}</span>{" "}
              {total === 1 ? "package" : "packages"} found
              {category ? (
                <>
                  {" "}
                  in <span className="font-semibold text-burgundy-700">{category}</span>
                </>
              ) : null}
            </>
          )}
        </p>
        {isFetching && !isLoading ? (
          <span className="text-xs text-ink-400">Updating…</span>
        ) : null}
      </div>

      {/* --- Results ------------------------------------------------------- */}
      {isLoading ? (
        <CardSkeletonGrid count={6} />
      ) : isError ? (
        <EmptyState
          icon={AlertTriangle}
          title="Couldn't load packages"
          description="The request to the server failed. Check your connection and try again."
          actionLabel="Try again"
          onAction={() => refetch()}
        />
      ) : items.length === 0 ? (
        <EmptyState
          icon={SearchX}
          title="No packages match your filters"
          description="Try widening the price range, clearing the search or picking another category."
          actionLabel="Clear filters"
          onAction={clearFilters}
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((pkg) => (
            <PackageCard key={pkg.id ?? pkg._id} pkg={pkg} />
          ))}
        </div>
      )}

      <Pagination
        page={page}
        totalPages={totalPages}
        disabled={isFetching}
        onPageChange={(next) =>
          updateParams({ page: next <= 1 ? null : String(next) }, "push")
        }
        className="pt-2"
      />
    </div>
  );
}
