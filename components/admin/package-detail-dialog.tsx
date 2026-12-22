"use client";

import { useQuery } from "@tanstack/react-query";
import { CalendarDays, Pencil, Sparkles, Utensils } from "lucide-react";
import { api } from "@/lib/api";
import { endpoints } from "@/lib/endpoints";
import { unwrapOne } from "@/lib/types";
import { formatCurrency, formatDate, fallbackImage } from "@/lib/utils";
import { Badge, StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { QueryError } from "@/components/admin/list-tools";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export interface AdminPackage {
  id: string;
  name: string;
  description: string;
  categoryId: string;
  categoryName?: string;
  image?: string;
  images?: string[];
  pricePerPerson: number;
  minGuests: number;
  menuItems: {
    id?: string;
    name: string;
    image?: string;
    description?: string;
    foodCategory: string;
  }[];
  additionalInfo?: string;
  status?: string;
  visibility?: string;
  featured?: boolean;
  deleted?: boolean;
  archived?: boolean;
  managerId?: string;
  createdAt?: string;
  updatedAt?: string;
  manager?: {
    id: string;
    name: string;
    image?: string;
    businessInfo?: { businessName?: string; description?: string } | null;
  } | null;
}

/** Course order used to group the menu in the detail view. */
const FOOD_ORDER = [
  "Appetizer",
  "Salad",
  "Soup",
  "Main Course",
  "Side Dish",
  "Snack",
  "Dessert",
  "Beverage",
];

/** Full package detail: gallery, manager info and menu grouped by course. */
export function PackageDetailDialog({
  packageId,
  onOpenChange,
  onEdit,
}: {
  packageId: string | null;
  onOpenChange: (open: boolean) => void;
  /** Opens the edit dialog for the currently viewed package. */
  onEdit?: (pkg: AdminPackage) => void;
}) {
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ["admin", "package", packageId],
    queryFn: () =>
      api
        .get(endpoints.admin.packageDetail(packageId!))
        .then((res) => unwrapOne<AdminPackage>(res)),
    enabled: Boolean(packageId),
  });

  const grouped = new Map<string, NonNullable<AdminPackage["menuItems"]>>();
  for (const item of data?.menuItems ?? []) {
    const key = item.foodCategory || "Other";
    if (!grouped.has(key)) grouped.set(key, []);
    grouped.get(key)!.push(item);
  }
  const courses = FOOD_ORDER.filter((course) => grouped.has(course)).concat(
    [...grouped.keys()].filter((key) => !FOOD_ORDER.includes(key)),
  );

  const gallery = (data?.images?.length ? data.images : data?.image ? [data.image] : []);

  return (
    <Dialog open={Boolean(packageId)} onOpenChange={onOpenChange}>
      <DialogContent size="lg">
        <DialogHeader>
          <DialogTitle>Package details</DialogTitle>
          <DialogDescription>
            Gallery, menu and partner information for this package.
          </DialogDescription>
        </DialogHeader>

        {isPending ? (
          <div className="space-y-4" aria-hidden>
            <Skeleton className="h-44 w-full rounded-lg" />
            <Skeleton className="h-6 w-2/3" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-32 w-full rounded-lg" />
          </div>
        ) : isError ? (
          <QueryError
            title="We couldn't load this package"
            description="The package detail didn't come through. Try again in a moment."
            onRetry={() => void refetch()}
          />
        ) : data ? (
          <div className="space-y-5">
            {/* Cover + headline */}
            <div className="flex flex-col gap-4 sm:flex-row">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={gallery[0] || fallbackImage(data.name)}
                alt=""
                className="h-36 w-full shrink-0 rounded-xl border border-border object-cover sm:w-48"
              />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-display text-lg font-semibold text-ink-900">{data.name}</h3>
                  <StatusBadge status={data.status ?? "published"} />
                  {data.featured ? (
                    <Badge variant="accent">
                      <Sparkles className="mr-1 size-3" aria-hidden /> Featured
                    </Badge>
                  ) : null}
                  {data.deleted || data.archived ? (
                    <Badge variant="muted">Archived</Badge>
                  ) : null}
                </div>
                <p className="mt-1 text-sm text-muted-foreground">{data.categoryName ?? "Uncategorised"}</p>
                <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-ink-400">Price</p>
                    <p className="font-semibold text-ink-900">{formatCurrency(data.pricePerPerson)}/person</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-ink-400">Min guests</p>
                    <p className="font-semibold text-ink-900">{data.minGuests}</p>
                  </div>
                </div>
                {data.createdAt ? (
                  <p className="mt-3 flex items-center gap-1.5 text-xs text-ink-400">
                    <CalendarDays className="size-3.5" aria-hidden />
                    Created {formatDate(data.createdAt)}
                    {data.updatedAt && data.updatedAt !== data.createdAt
                      ? ` · Updated ${formatDate(data.updatedAt)}`
                      : ""}
                  </p>
                ) : null}
              </div>
            </div>

            {/* Description */}
            <section>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-ink-400">Description</h4>
              <p className="mt-1.5 whitespace-pre-line text-sm text-muted-foreground">
                {data.description}
              </p>
              {data.additionalInfo ? (
                <p className="mt-2 whitespace-pre-line text-sm text-muted-foreground">
                  {data.additionalInfo}
                </p>
              ) : null}
            </section>

            {/* Manager */}
            <section className="rounded-xl border border-border bg-cream-50 p-4">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-ink-400">
                Catering partner
              </h4>
              {data.manager ? (
                <div className="mt-2 flex items-center gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-burgundy-700 text-sm font-bold text-cream-50">
                    {data.manager.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={data.manager.image} alt="" className="h-full w-full object-cover" />
                    ) : (
                      (data.manager.name || "?").charAt(0).toUpperCase()
                    )}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink-900">{data.manager.name}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {data.manager.businessInfo?.businessName || "No business name"}
                    </p>
                  </div>
                </div>
              ) : (
                <p className="mt-2 text-sm text-muted-foreground">Manager account no longer exists.</p>
              )}
            </section>

            {/* Gallery */}
            {gallery.length > 0 ? (
              <section>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-ink-400">
                  Gallery ({gallery.length})
                </h4>
                <ul className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-4">
                  {gallery.map((url, index) => (
                    <li
                      key={`${url}-${index}`}
                      className="relative aspect-[4/3] overflow-hidden rounded-lg border border-border bg-cream-100"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={url} alt={`Gallery image ${index + 1}`} className="h-full w-full object-cover" />
                      {index === 0 ? (
                        <span className="absolute bottom-1 left-1 rounded bg-burgundy-700 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-cream-50">
                          Cover
                        </span>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            {/* Menu grouped by course */}
            <section>
              <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-ink-400">
                <Utensils className="size-3.5" aria-hidden />
                Menu ({data.menuItems?.length ?? 0} items)
              </h4>
              {courses.length > 0 ? (
                <div className="mt-2 space-y-3">
                  {courses.map((course) => (
                    <div key={course} className="rounded-xl border border-border bg-card p-3.5">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-burgundy-700">
                        {course}
                      </p>
                      <ul className="mt-2 divide-y divide-border">
                        {(grouped.get(course) ?? []).map((item, index) => (
                          <li key={item.id ?? `${course}-${index}`} className="flex items-start gap-3 py-2">
                            <span className="min-w-0 flex-1">
                              <span className="block text-sm font-semibold text-ink-900">{item.name}</span>
                              {item.description ? (
                                <span className="block text-xs text-muted-foreground">{item.description}</span>
                              ) : null}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-2 text-sm text-muted-foreground">No menu items yet.</p>
              )}
            </section>
          </div>
        ) : null}

        {data ? (
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => onEdit?.(data)}
              disabled={!onEdit}
            >
              <Pencil className="mr-1.5 size-3.5" aria-hidden /> Edit package
            </Button>
          </DialogFooter>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
