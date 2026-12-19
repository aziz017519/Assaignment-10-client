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

export default function CustomerPaymentsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["payments", "mine"],
    queryFn: () =>
      api
        .get(endpoints.payments.mine("?limit=100"))
        .then((res) => unwrapList<Transaction>(res).items),
  });

  const payments = data ?? [];

  return (
    <div className="space-y-5">
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {isLoading
          ? "Loading payments…"
          : `${payments.length} ${payments.length === 1 ? "transaction" : "transactions"}`}
      </p>

      {isLoading ? (
        <CardSkeletonGrid count={3} />
      ) : payments.length === 0 ? (
        <EmptyState
          icon={CreditCard}
          title="No payments yet"
          description="Once a booking is confirmed you can pay securely with Stripe. Receipts then live here forever."
          actionLabel="Browse packages"
          actionHref="/packages"
        />
      ) : (
        <div className="rounded-xl border border-border bg-card shadow-soft">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Package</TableHead>
                <TableHead>Method</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-10" aria-label="Actions" />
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
                      {packageName}
                    </TableCell>
                    <TableCell className="capitalize text-muted-foreground">
                      {payment.method ?? "stripe"}
                    </TableCell>
                    <TableCell className="text-right font-semibold text-ink-900">
                      {formatCurrency(payment.amount)}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={payment.status} />
                    </TableCell>
                    <TableCell>
                      {payment.sessionId || payment.transactionId ? (
                        <span
                          className="inline-flex text-ink-400"
                          title={
                            payment.transactionId
                              ? `Transaction ${payment.transactionId}`
                              : "Stripe session"
                          }
                        >
                          <ExternalLink className="size-4" aria-hidden />
                        </span>
                      ) : null}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}

      <p className="text-xs text-muted-foreground">
        Need a copy of a receipt?{" "}
        <Link href="/contact" className="font-semibold text-burgundy-700 hover:underline">
          Contact support
        </Link>{" "}
        with the booking ID and we&apos;ll resend it.
      </p>
    </div>
  );
}
