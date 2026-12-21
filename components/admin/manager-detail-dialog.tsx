"use client";

import { useQuery } from "@tanstack/react-query";
import { Briefcase, CalendarCheck, Package, Wallet } from "lucide-react";
import { api } from "@/lib/api";
import { endpoints } from "@/lib/endpoints";
import { unwrapOne } from "@/lib/types";
import { formatCurrency, formatDate } from "@/lib/utils";
import { StatusBadge } from "@/components/ui/badge";
import { QueryError } from "@/components/admin/list-tools";
import { Skeleton, TableSkeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface ManagerDetail {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  phone?: string | null;
  status: string;
  createdAt?: string;
  businessInfo?: {
    businessName?: string;
    description?: string;
    contactNumber?: string;
    address?: string;
  } | null;
  packages: {
    id: string;
    name: string;
    pricePerPerson: number;
    categoryName?: string;
    status?: string;
  }[];
  recentBookings: {
    id: string;
    customerName?: string;
    eventDate: string;
    totalAmount: number;
    status: string;
  }[];
  totalBookings: number;
  revenue: { total: number; transactions: number };
}

function DetailStat({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Package;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-lg border border-border bg-cream-50 p-3.5">
      <span className="inline-flex size-8 items-center justify-center rounded-full bg-burgundy-50 text-burgundy-700">
        <Icon className="size-4" aria-hidden />
      </span>
      <p className="mt-2 text-xs font-semibold uppercase tracking-wider text-ink-400">{label}</p>
      <p className="font-display text-lg font-semibold text-ink-900">{value}</p>
    </div>
  );
}

/**
 * Full manager detail: profile, business info, packages, bookings and
 * revenue — everything the list row can't show.
 */
export function ManagerDetailDialog({
  managerId,
  onOpenChange,
}: {
  managerId: string | null;
  onOpenChange: (open: boolean) => void;
}) {
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ["managers", "detail", managerId],
    queryFn: () =>
      api
        .get(endpoints.admin.managerDetail(managerId!))
        .then((res) => unwrapOne<ManagerDetail>(res)),
    enabled: Boolean(managerId),
  });

  const business = data?.businessInfo;

  return (
    <Dialog open={Boolean(managerId)} onOpenChange={onOpenChange}>
      <DialogContent size="lg">
        <DialogHeader>
          <DialogTitle>Manager details</DialogTitle>
          <DialogDescription>
            Profile, business information, packages and revenue for this partner.
          </DialogDescription>
        </DialogHeader>

        {isPending ? (
          <div className="space-y-4" aria-hidden>
            <div className="flex items-center gap-3">
              <Skeleton className="size-12 rounded-full" />
              <div className="space-y-2">
                <Skeleton className="h-5 w-40" />
                <Skeleton className="h-3.5 w-56" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {Array.from({ length: 4 }).map((_, index) => (
                <Skeleton key={index} className="h-24 rounded-lg" />
              ))}
            </div>
            <TableSkeleton rows={3} cols={3} />
          </div>
        ) : isError ? (
          <QueryError
            title="We couldn't load this manager"
            description="The profile didn't come through. Try again in a moment."
            onRetry={() => void refetch()}
          />
        ) : data ? (
          <div className="space-y-5">
            {/* Profile */}
            <div className="flex items-start gap-3">
              <span className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-burgundy-700 font-display text-lg font-bold text-cream-50">
                {data.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={data.image} alt="" className="h-full w-full object-cover" />
                ) : (
                  (data.name || "?").charAt(0).toUpperCase()
                )}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-display text-lg font-semibold text-ink-900">{data.name}</h3>
                  <StatusBadge status={data.status} />
                </div>
                <p className="break-all text-sm text-muted-foreground">{data.email}</p>
                <p className="text-sm text-muted-foreground">{data.phone || "No phone on file"}</p>
                {data.createdAt ? (
                  <p className="text-xs text-ink-400">Joined {formatDate(data.createdAt)}</p>
                ) : null}
              </div>
            </div>

            {/* Headline numbers */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <DetailStat icon={Package} label="Packages" value={(data.packages?.length ?? 0).toLocaleString()} />
              <DetailStat icon={CalendarCheck} label="Bookings" value={(data.totalBookings ?? 0).toLocaleString()} />
              <DetailStat icon={Wallet} label="Revenue" value={formatCurrency(data.revenue?.total ?? 0)} />
              <DetailStat
                icon={Briefcase}
                label="Transactions"
                value={(data.revenue?.transactions ?? 0).toLocaleString()}
              />
            </div>

            {/* Business info */}
            <section className="rounded-xl border border-border bg-cream-50 p-4">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-ink-400">
                Business information
              </h4>
              {business?.businessName || business?.description || business?.address ? (
                <div className="mt-2 space-y-1.5 text-sm">
                  {business?.businessName ? (
                    <p className="font-semibold text-ink-900">{business.businessName}</p>
                  ) : null}
                  {business?.description ? (
                    <p className="text-muted-foreground">{business.description}</p>
                  ) : null}
                  <p className="text-muted-foreground">
                    {[business?.address, business?.contactNumber].filter(Boolean).join(" · ") ||
                      "No address or contact number"}
                  </p>
                </div>
              ) : (
                <p className="mt-2 text-sm text-muted-foreground">
                  This partner hasn&apos;t filled in their business profile yet.
                </p>
              )}
            </section>

            {/* Packages */}
            <section>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-ink-400">
                Packages ({data.packages?.length ?? 0})
              </h4>
              {data.packages && data.packages.length > 0 ? (
                <ul className="mt-2 divide-y divide-border rounded-xl border border-border bg-card">
                  {data.packages.map((pkg) => (
                    <li key={pkg.id} className="flex items-center justify-between gap-3 p-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-ink-900">{pkg.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {pkg.categoryName || "Uncategorised"} · {formatCurrency(pkg.pricePerPerson)}/person
                        </p>
                      </div>
                      <StatusBadge status={pkg.status ?? "active"} />
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-sm text-muted-foreground">No packages yet.</p>
              )}
            </section>

            {/* Recent bookings */}
            <section>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-ink-400">
                Recent bookings
              </h4>
              {data.recentBookings && data.recentBookings.length > 0 ? (
                <ul className="mt-2 divide-y divide-border rounded-xl border border-border bg-card">
                  {data.recentBookings.slice(0, 6).map((booking) => (
                    <li key={booking.id} className="flex items-center justify-between gap-3 p-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-ink-900">
                          {booking.customerName || "Customer"}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {formatDate(booking.eventDate)} · {formatCurrency(booking.totalAmount)}
                        </p>
                      </div>
                      <StatusBadge status={booking.status} />
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-sm text-muted-foreground">No bookings yet.</p>
              )}
            </section>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
