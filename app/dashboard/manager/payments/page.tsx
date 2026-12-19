"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { CreditCard, ExternalLink } from "lucide-react";
import { api } from "@/lib/api";
import { endpoints } from "@/lib/endpoints";
import { unwrapList, type Transaction } from "@/lib/types";
import { formatCurrency, formatDate } from "@/lib/utils";
import { StatusBadge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { CardSkeletonGrid } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default function ManagerPaymentsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["payments", "manager"],
    queryFn: () =>
      api
        .get(endpoints.payments.manager("?limit=100"))
        .then((res) => unwrapList<Transaction>(res).items),
  });

  const payments = data ?? [];
  const totalReceived = payments
    .filter((payment) => payment.status === "paid" || payment.status === "successful")
    .reduce((sum, payment) => sum + Number(payment.amount || 0), 0);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {isLoading
            ? "Loading payments…"
            : `${payments.length} transaction${payments.length === 1 ? "" : "s"}`}
        </p>
        {!isLoading ? (
          <span className="rounded-lg border border-border bg-card px-4 py-2 text-sm shadow-soft">
            <span className="text-muted-foreground">Received: </span>
            <strong className="font-display text-base text-burgundy-700">
              {formatCurrency(totalReceived)}
            </strong>
          </span>
        ) : null}
      </div>

      {isLoading ? (
        <CardSkeletonGrid count={3} />
      ) : payments.length === 0 ? (
        <EmptyState
          icon={CreditCard}
          title="No payments yet"
          description="Payments appear here as soon as customers pay for confirmed bookings."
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
              {payments.map((payment) => {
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
                      <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                        <ExternalLink className="size-3.5" aria-hidden />
                        <span className="truncate">
                          {payment.transactionId ?? payment.sessionId ?? "—"}
                        </span>
                      </span>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}

      <p className="text-xs text-muted-foreground">
        Payout questions?{" "}
        <Link href="/contact" className="font-semibold text-burgundy-700 hover:underline">
          Contact support
        </Link>
        .
      </p>
    </div>
  );
}
