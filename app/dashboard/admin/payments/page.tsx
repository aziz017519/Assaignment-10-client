"use client";

import { useQuery } from "@tanstack/react-query";
import { CreditCard, Wallet, TrendingUp, XCircle } from "lucide-react";
import { api } from "@/lib/api";
import { endpoints } from "@/lib/endpoints";
import { unwrapList, type Transaction } from "@/lib/types";
import { formatCurrency, formatDate } from "@/lib/utils";
import { StatusBadge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { CardSkeletonGrid, StatSkeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface PaymentStats {
  totalRevenue?: number;
  paidCount?: number;
  pendingCount?: number;
  failedCount?: number;
  total?: number;
}

export default function AdminPaymentsPage() {
  const { data: payments, isLoading } = useQuery({
    queryKey: ["payments", "admin"],
    queryFn: () =>
      api
        .get(endpoints.payments.all("?limit=100"))
        .then((res) => unwrapList<Transaction>(res).items),
  });

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["payments", "stats"],
    queryFn: () => api.get(endpoints.payments.stats) as Promise<PaymentStats>,
    retry: 1,
  });

  const items = payments ?? [];
  const computedRevenue = items
    .filter((payment) => payment.status === "paid" || payment.status === "successful")
    .reduce((sum, payment) => sum + Number(payment.amount || 0), 0);

  const revenue = stats?.totalRevenue ?? computedRevenue;
  const paidCount =
    stats?.paidCount ??
    items.filter((payment) => payment.status === "paid" || payment.status === "successful")
      .length;
  const failedCount =
    stats?.failedCount ??
    items.filter((payment) => payment.status === "failed").length;

  return (
    <div className="space-y-5">
      {/* Summary cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        {statsLoading ? (
          <>
            <StatSkeleton />
            <StatSkeleton />
            <StatSkeleton />
          </>
        ) : (
          <>
            <div className="rounded-xl border border-border bg-card p-5 shadow-soft">
              <span className="inline-flex size-9 items-center justify-center rounded-full bg-burgundy-50 text-burgundy-700">
                <Wallet className="size-4.5" aria-hidden />
              </span>
              <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-ink-400">
                Total revenue
              </p>
              <p className="font-display text-2xl font-semibold text-burgundy-700">
                {formatCurrency(revenue)}
              </p>
            </div>
            <div className="rounded-xl border border-border bg-card p-5 shadow-soft">
              <span className="inline-flex size-9 items-center justify-center rounded-full bg-herb-50 text-herb-600">
                <TrendingUp className="size-4.5" aria-hidden />
              </span>
              <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-ink-400">
                Successful payments
              </p>
              <p className="font-display text-2xl font-semibold text-ink-900">
                {paidCount}
              </p>
            </div>
            <div className="rounded-xl border border-border bg-card p-5 shadow-soft">
              <span className="inline-flex size-9 items-center justify-center rounded-full bg-red-50 text-destructive">
                <XCircle className="size-4.5" aria-hidden />
              </span>
              <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-ink-400">
                Failed payments
              </p>
              <p className="font-display text-2xl font-semibold text-ink-900">
                {failedCount}
              </p>
            </div>
          </>
        )}
      </div>

      {/* Transactions */}
      {isLoading ? (
        <CardSkeletonGrid count={3} />
      ) : items.length === 0 ? (
        <EmptyState
          icon={CreditCard}
          title="No transactions yet"
          description="Every Stripe payment across the platform will be listed here."
        />
      ) : (
        <div className="rounded-xl border border-border bg-card shadow-soft">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Package</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Reference</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((payment) => {
                const id = payment.id ?? payment._id ?? "";
                const booking =
                  typeof payment.booking === "object" ? payment.booking : null;
                const packageName =
                  payment.packageName ??
                  (booking
                    ? typeof booking.package === "object"
                      ? booking.package?.name
                      : booking.packageName
                    : null) ??
                  "Booking";

                return (
                  <TableRow key={id}>
                    <TableCell className="whitespace-nowrap">
                      {formatDate(payment.paidAt || payment.createdAt)}
                    </TableCell>
                    <TableCell className="font-medium text-ink-900">
                      {payment.customerName ??
                        (booking
                          ? booking.customerName ??
                            (typeof booking.customer === "object"
                              ? booking.customer?.name
                              : undefined)
                          : null) ??
                        "Customer"}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {packageName}
                    </TableCell>
                    <TableCell className="text-right font-semibold text-ink-900">
                      {formatCurrency(payment.amount)}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={payment.status} />
                    </TableCell>
                    <TableCell>
                      <span className="text-xs text-muted-foreground">
                        {payment.transactionId ?? payment.sessionId ?? "—"}
                      </span>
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
