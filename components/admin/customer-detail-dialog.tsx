"use client";

import { useQuery } from "@tanstack/react-query";
import { CalendarCheck, Receipt, Wallet } from "lucide-react";
import { api } from "@/lib/api";
import { endpoints } from "@/lib/endpoints";
import { unwrapOne } from "@/lib/types";
import { formatCurrency, formatDate } from "@/lib/utils";
import { StatusBadge } from "@/components/ui/badge";
import { QueryError } from "@/components/admin/list-tools";
import { Skeleton, TableSkeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface CustomerDetail {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  phone?: string | null;
  role: string;
  status: string;
  createdAt?: string;
  bookingSummary: {
    total: number;
    byStatus: { status: string; count: number }[];
    totalSpent: number;
    transactions: number;
  };
  recentBookings: {
    id: string;
    eventDate: string;
    totalAmount: number;
    status: string;
    paymentStatus?: string;
    paymentStatusLabel?: string;
    packageSnapshot?: { name?: string };
  }[];
}

function DetailStat({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Wallet;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-lg border border-border bg-cream-50 p-3.5">
      <span className="inline-flex size-8 items-center justify-center rounded-full bg-herb-50 text-herb-600">
        <Icon className="size-4" aria-hidden />
      </span>
      <p className="mt-2 text-xs font-semibold uppercase tracking-wider text-ink-400">{label}</p>
      <p className="font-display text-lg font-semibold text-ink-900">{value}</p>
    </div>
  );
}

/**
 * Customer detail: profile, booking summary (totals, spend, transactions,
 * status breakdown) and the most recent bookings.
 */
export function CustomerDetailDialog({
  customerId,
  onOpenChange,
}: {
  customerId: string | null;
  onOpenChange: (open: boolean) => void;
}) {
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ["users", "customers", "detail", customerId],
    queryFn: () =>
      api
        .get(endpoints.admin.customerDetail(customerId!))
        .then((res) => unwrapOne<CustomerDetail>(res)),
    enabled: Boolean(customerId),
  });

  const summary = data?.bookingSummary;

  return (
    <Dialog open={Boolean(customerId)} onOpenChange={onOpenChange}>
      <DialogContent size="lg">
        <DialogHeader>
          <DialogTitle>Customer details</DialogTitle>
          <DialogDescription>
            Profile, booking history and spending for this customer.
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
            <div className="grid grid-cols-3 gap-3">
              {Array.from({ length: 3 }).map((_, index) => (
                <Skeleton key={index} className="h-24 rounded-lg" />
              ))}
            </div>
            <TableSkeleton rows={4} cols={4} />
          </div>
        ) : isError ? (
          <QueryError
            title="We couldn't load this customer"
            description="The profile didn't come through. Try again in a moment."
            onRetry={() => void refetch()}
          />
        ) : data ? (
          <div className="space-y-5">
            {/* Profile */}
            <div className="flex items-start gap-3">
              <span className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-herb-500 font-display text-lg font-bold text-cream-50">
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

            {/* Booking summary */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <DetailStat
                icon={CalendarCheck}
                label="Total bookings"
                value={(summary?.total ?? 0).toLocaleString()}
              />
              <DetailStat
                icon={Wallet}
                label="Total spent"
                value={formatCurrency(summary?.totalSpent ?? 0)}
              />
              <DetailStat
                icon={Receipt}
                label="Transactions"
                value={(summary?.transactions ?? 0).toLocaleString()}
              />
            </div>

            {/* Status breakdown */}
            {summary?.byStatus && summary.byStatus.length > 0 ? (
              <section>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-ink-400">
                  Bookings by status
                </h4>
                <div className="mt-2 flex flex-wrap gap-2">
                  {summary.byStatus.map((row) => (
                    <span
                      key={row.status}
                      className="inline-flex items-center gap-2 rounded-full border border-border bg-cream-50 px-3 py-1.5 text-sm"
                    >
                      <StatusBadge status={row.status} />
                      <span className="font-semibold text-ink-900">{row.count}</span>
                    </span>
                  ))}
                </div>
              </section>
            ) : null}

            {/* Recent bookings */}
            <section>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-ink-400">
                Recent bookings
              </h4>
              {data.recentBookings && data.recentBookings.length > 0 ? (
                <div className="mt-2 overflow-hidden rounded-xl border border-border bg-card">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Package</TableHead>
                        <TableHead>Event date</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Total</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {data.recentBookings.slice(0, 6).map((booking) => (
                        <TableRow key={booking.id}>
                          <TableCell className="font-medium text-ink-900">
                            {booking.packageSnapshot?.name || "Package"}
                          </TableCell>
                          <TableCell className="whitespace-nowrap text-muted-foreground">
                            {formatDate(booking.eventDate)}
                          </TableCell>
                          <TableCell>
                            <StatusBadge status={booking.status} />
                          </TableCell>
                          <TableCell className="text-right font-semibold text-ink-900">
                            {formatCurrency(booking.totalAmount)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              ) : (
                <p className="mt-2 text-sm text-muted-foreground">
                  This customer hasn&apos;t booked anything yet.
                </p>
              )}
            </section>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
