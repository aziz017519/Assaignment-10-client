"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Package, Pencil, Plus, Star, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import { endpoints } from "@/lib/endpoints";
import { unwrapPaginated, type Package as PackageType } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";
import { StatusBadge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { CardSkeletonGrid } from "@/components/ui/skeleton";
import { ConfirmDialog } from "@/components/ui/alert-dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

function DeletePackageButton({ id, name }: { id: string; name: string }) {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: () =>
      api.delete(endpoints.packages.remove(id), { redirectOn403: false }),
    onSuccess: () => {
      toast.success(`“${name}” deleted`);
      setOpen(false);
      void queryClient.invalidateQueries({ queryKey: ["packages"] });
    },
    onError: () => setOpen(false),
  });

  return (
    <>
      <button
        type="button"
        aria-label={`Delete ${name}`}
        onClick={() => setOpen(true)}
        className="rounded-md p-2 text-destructive transition-colors hover:bg-red-50"
      >
        <Trash2 className="size-4" />
      </button>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title={`Delete “${name}”?`}
        description="This removes the package permanently. Existing bookings keep their own records."
        confirmLabel="Delete package"
        destructive
        loading={mutation.isPending}
        onConfirm={() => mutation.mutate()}
      />
    </>
  );
}

export default function ManagerPackagesPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["packages", "mine"],
    queryFn: () =>
      api
        .get(endpoints.packages.mine("?limit=100"))
        .then((res) => unwrapPaginated<PackageType>(res, 1, 100).items),
  });

  const packages = useMemo(() => data ?? [], [data]);
  const activeCount = packages.filter((pkg) => pkg.status === "published").length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {isLoading
            ? "Loading your packages…"
            : `${packages.length} package${packages.length === 1 ? "" : "s"} · ${activeCount} active`}
        </p>
        <Link href="/dashboard/manager/packages/new" className={buttonVariants({ size: "sm" })}>
          <Plus className="mr-1.5 size-3.5" /> New package
        </Link>
      </div>

      {isLoading ? (
        <CardSkeletonGrid count={3} />
      ) : packages.length === 0 ? (
        <EmptyState
          icon={Package}
          title="Create your first package"
          description="Packages are what customers browse and book. Add your menu, photos and pricing to go live."
          actionLabel="New package"
          actionHref="/dashboard/manager/packages/new"
        />
      ) : (
        <div className="rounded-xl border border-border bg-card shadow-soft">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Package</TableHead>
                <TableHead className="text-right">Price / person</TableHead>
                <TableHead>Guests</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Featured</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {packages.map((pkg) => {
                const id = pkg.id ?? pkg._id ?? "";
                const categoryName =
                  typeof pkg.category === "object"
                    ? pkg.category?.name
                    : pkg.categoryName ?? pkg.category ?? "—";

                return (
                  <TableRow key={id}>
                    <TableCell>
                      <span className="block font-semibold text-ink-900">
                        {pkg.name}
                      </span>
                      <span className="block text-xs text-muted-foreground">
                        {categoryName} · {pkg.menuItems?.length ?? 0} menu items
                      </span>
                    </TableCell>
                    <TableCell className="text-right font-semibold text-burgundy-700">
                      {formatCurrency(pkg.pricePerPerson)}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-muted-foreground">
                      {pkg.minGuests}
                      {pkg.maxGuests ? `–${pkg.maxGuests}` : "+"}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={pkg.status ?? "published"} />
                    </TableCell>
                    <TableCell>
                      {pkg.featured || pkg.isFeatured ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-saffron-700">
                          <Star className="size-3.5 fill-saffron-400 text-saffron-400" />
                          Featured
                        </span>
                      ) : (
                        <span className="text-xs text-ink-400">—</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center justify-end gap-1">
                        <Link
                          href={`/dashboard/manager/packages/${id}/edit`}
                          aria-label={`Edit ${pkg.name}`}
                          className="rounded-md p-2 text-ink-500 transition-colors hover:bg-cream-100 hover:text-ink-900"
                        >
                          <Pencil className="size-4" />
                        </Link>
                        <DeletePackageButton id={id} name={pkg.name} />
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
