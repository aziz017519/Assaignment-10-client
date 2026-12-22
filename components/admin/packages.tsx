"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { EyeOff, Package, Pencil, Sparkles, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import { endpoints } from "@/lib/endpoints";
import { unwrapList, unwrapOne, unwrapPaginated, type Category, type Manager } from "@/lib/types";
import { fallbackImage, formatCurrency } from "@/lib/utils";
import { useDebouncedValue } from "@/lib/hooks/use-debounced-value";
import { Badge, StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/alert-dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { TableSkeleton } from "@/components/ui/skeleton";
import { PackageDetailDialog, type AdminPackage } from "@/components/admin/package-detail-dialog";
import { PackageEditDialog } from "@/components/admin/package-edit-dialog";
import {
  FilterSelect,
  ListFooter,
  ListToolbar,
  QueryError,
} from "@/components/admin/list-tools";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const LIMIT = 20;
const QUERY_KEY = ["admin", "packages"];

/** Admin packages list: server-side search/filters/pagination + full actions. */
export function AdminPackages() {
  const queryClient = useQueryClient();

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [managerId, setManagerId] = useState("");
  const [visibility, setVisibility] = useState("");
  const [page, setPage] = useState(1);

  const [detailId, setDetailId] = useState<string | null>(null);
  const [editing, setEditing] = useState<AdminPackage | null>(null);
  const [removing, setRemoving] = useState<AdminPackage | null>(null);

  const debouncedSearch = useDebouncedValue(search, 400);

  const query = new URLSearchParams();
  if (debouncedSearch.trim()) query.set("search", debouncedSearch.trim());
  if (category) query.set("category", category);
  if (managerId) query.set("managerId", managerId);
  if (visibility) query.set("status", visibility);
  query.set("page", String(page));
  query.set("limit", String(LIMIT));

  const { data, isPending, isFetching, isError, refetch } = useQuery({
    queryKey: [...QUERY_KEY, debouncedSearch.trim(), category, managerId, visibility, page],
    queryFn: () =>
      api
        .get(endpoints.admin.packages(`?${query.toString()}`))
        .then((res) => unwrapPaginated<AdminPackage>(res, page, LIMIT)),
    placeholderData: (previous) => previous,
  });

  const { data: categories } = useQuery({
    queryKey: ["categories"],
    queryFn: () =>
      api.get(endpoints.categories.list()).then((res) => unwrapList<Category>(res).items),
    staleTime: 5 * 60 * 1000,
  });

  const { data: managers } = useQuery({
    queryKey: ["managers", "filter"],
    queryFn: () =>
      api
        .get(endpoints.admin.managers("?limit=100"))
        .then((res) => unwrapPaginated<Manager>(res, 1, 100).items),
    staleTime: 5 * 60 * 1000,
  });

  // The list endpoint doesn't join the owner; resolve names from the manager
  // list. Packages owned by non-manager accounts (e.g. the seeded admin)
  // show a dash — the detail dialog joins and names them properly.
  const managerName = (id?: string) =>
    (managers ?? []).find((manager) => manager.id === id)?.name ?? "—";

  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    void queryClient.invalidateQueries({ queryKey: ["admin", "package"] });
    void queryClient.invalidateQueries({ queryKey: ["packages"] });
  };

  const visibilityMutation = useMutation({
    mutationFn: (input: { pkg: AdminPackage; next: "published" | "hidden" }) =>
      api.patch(
        endpoints.admin.packageVisibility(input.pkg.id),
        { visibility: input.next },
        { redirectOn403: false },
      ),
    onSuccess: (_res, input) => {
      toast.success(
        input.next === "published"
          ? `"${input.pkg.name}" is now published`
          : `"${input.pkg.name}" is now hidden`,
      );
      invalidate();
    },
  });

  const featuredMutation = useMutation({
    mutationFn: (input: { pkg: AdminPackage; next: boolean }) =>
      api.patch(
        endpoints.admin.packageFeatured(input.pkg.id),
        { isFeatured: input.next },
        { redirectOn403: false },
      ),
    onSuccess: (_res, input) => {
      toast.success(
        input.next
          ? `Featured "${input.pkg.name}" on the home page`
          : `Removed "${input.pkg.name}" from featured`,
      );
      invalidate();
    },
  });

  const removeMutation = useMutation({
    mutationFn: (pkg: AdminPackage) =>
      api.delete(endpoints.admin.removePackage(pkg.id), { redirectOn403: false }),
    onSuccess: (res, pkg) => {
      const result = unwrapOne<{ softDeleted?: boolean; message?: string }>(res);
      toast.success(result?.message ?? `"${pkg.name}" removed`);
      setRemoving(null);
      setDetailId(null);
      invalidate();
    },
    onError: () => setRemoving(null),
  });

  const packages = data?.items ?? [];
  const hasFilters = Boolean(debouncedSearch.trim() || category || managerId || visibility);

  return (
    <div className="space-y-5">
      <ListToolbar
        search={search}
        onSearchChange={(value) => {
          setSearch(value);
          setPage(1);
        }}
        searchPlaceholder="Search by package name…"
        searchLabel="Search packages"
      >
        <FilterSelect
          label="Filter by category"
          value={category}
          onChange={(value) => {
            setCategory(value);
            setPage(1);
          }}
          options={[
            { value: "", label: "All categories" },
            ...(categories ?? []).map((item) => ({ value: item.id, label: item.name })),
          ]}
        />
        <FilterSelect
          label="Filter by manager"
          value={managerId}
          onChange={(value) => {
            setManagerId(value);
            setPage(1);
          }}
          options={[
            { value: "", label: "All managers" },
            ...(managers ?? []).map((item) => ({ value: item.id, label: item.name })),
          ]}
        />
        <FilterSelect
          label="Filter by visibility"
          value={visibility}
          onChange={(value) => {
            setVisibility(value);
            setPage(1);
          }}
          options={[
            { value: "", label: "All visibility" },
            { value: "published", label: "Published" },
            { value: "hidden", label: "Hidden" },
          ]}
        />
      </ListToolbar>

      {isError ? (
        <QueryError
          title="We couldn't load the packages"
          description="The packages service didn't respond. Try again in a moment."
          onRetry={() => void refetch()}
        />
      ) : isPending ? (
        <TableSkeleton rows={6} cols={6} />
      ) : packages.length === 0 ? (
        <EmptyState
          icon={Package}
          title={hasFilters ? "No packages match" : "No packages yet"}
          description={
            hasFilters
              ? "Try different filters — name, category, manager or visibility."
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
                <TableHead>Manager</TableHead>
                <TableHead className="text-right">Per person</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {packages.map((pkg) => {
                const featured = Boolean(pkg.featured);
                const isPublished = (pkg.status ?? "published") === "published";
                return (
                  <TableRow key={pkg.id}>
                    <TableCell>
                      <button
                        type="button"
                        onClick={() => setDetailId(pkg.id)}
                        className="group flex items-center gap-3 text-left"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={pkg.images?.[0] || pkg.image || fallbackImage(pkg.name)}
                          alt=""
                          className="size-10 shrink-0 rounded-lg object-cover"
                        />
                        <span className="min-w-0">
                          <span className="block truncate font-semibold text-ink-900 group-hover:text-burgundy-700">
                            {pkg.name}
                          </span>
                          <span className="block text-xs text-muted-foreground">
                            {pkg.minGuests}+ guests
                            {featured ? " · Featured" : ""}
                            {pkg.deleted ? " · Archived" : ""}
                          </span>
                        </span>
                      </button>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{pkg.categoryName ?? "—"}</TableCell>
                    <TableCell className="text-muted-foreground">{managerName(pkg.managerId)}</TableCell>
                    <TableCell className="whitespace-nowrap text-right font-semibold text-ink-900">
                      {formatCurrency(pkg.pricePerPerson)}
                    </TableCell>
                    <TableCell>
                      {pkg.deleted ? (
                        <Badge variant="muted">Archived</Badge>
                      ) : (
                        <StatusBadge status={pkg.status ?? "published"} />
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setDetailId(pkg.id)}
                          aria-label={`View ${pkg.name}`}
                        >
                          View
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`Edit ${pkg.name}`}
                          onClick={() => setEditing(pkg)}
                        >
                          <Pencil className="size-3.5" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={visibilityMutation.isPending}
                          onClick={() =>
                            visibilityMutation.mutate({
                              pkg,
                              next: isPublished ? "hidden" : "published",
                            })
                          }
                        >
                          {isPublished ? (
                            <>
                              <EyeOff className="mr-1 size-3" aria-hidden /> Hide
                            </>
                          ) : (
                            "Publish"
                          )}
                        </Button>
                        <Button
                          variant={featured ? "default" : "ghost"}
                          size="icon-sm"
                          aria-pressed={featured}
                          aria-label={featured ? `Unfeature ${pkg.name}` : `Feature ${pkg.name}`}
                          disabled={featuredMutation.isPending}
                          onClick={() => featuredMutation.mutate({ pkg, next: !featured })}
                          className={featured ? "bg-saffron-500 text-ink-950 hover:bg-saffron-600" : ""}
                        >
                          <Sparkles className={featured ? "size-3.5 fill-current" : "size-3.5"} />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`Remove ${pkg.name}`}
                          onClick={() => setRemoving(pkg)}
                          className="text-destructive hover:bg-red-50"
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}

      {data ? (
        <ListFooter
          page={data.page}
          totalPages={data.totalPages}
          total={data.total}
          limit={LIMIT}
          disabled={isFetching}
          onPageChange={setPage}
          noun="packages"
        />
      ) : null}

      <PackageDetailDialog
        packageId={detailId}
        onOpenChange={(open) => !open && setDetailId(null)}
        onEdit={(pkg) => {
          setDetailId(null);
          setEditing(pkg);
        }}
      />

      <PackageEditDialog pkg={editing} onOpenChange={(open) => !open && setEditing(null)} />

      <ConfirmDialog
        open={Boolean(removing)}
        onOpenChange={(open) => !open && setRemoving(null)}
        title={`Remove "${removing?.name ?? ""}"?`}
        description={
          "Packages with existing bookings are archived instead of deleted, so booking history is preserved."
        }
        confirmLabel="Remove package"
        destructive
        loading={removeMutation.isPending}
        onConfirm={() => {
          if (removing) removeMutation.mutate(removing);
        }}
      />
    </div>
  );
}
