"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowLeft,
  Ban,
  Briefcase,
  CalendarDays,
  Flag,
  MapPin,
  Receipt,
  ShieldCheck,
  User,
  Users,
} from "lucide-react";
import { api } from "@/lib/api";
import { endpoints } from "@/lib/endpoints";
import { unwrapOne } from "@/lib/types";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Badge, StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { QueryError } from "@/components/admin/list-tools";
import { Skeleton } from "@/components/ui/skeleton";
import {
  CancelBookingDialog,
  FlagBookingDialog,
  ResolveFlagDialog,
  type BookingTarget,
} from "@/components/admin/booking-modals";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

/** Full shape returned by GET /api/admin/bookings/:id. */
interface AdminBookingDetail {
  id: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  packageId: string;
  managerId: string;
  packageSnapshot?: {
    name?: string;
    pricePerPerson?: number;
    minGuests?: number;
    categoryName?: string;
    image?: string;
    menuItems?: { name: string; description?: string; foodCategory?: string }[];
  };
  eventType: string;
  eventDate: string;
  location: string;
  guestCount: number;
  specialInstructions?: string;
  totalAmount: number;
  status: string;
  paymentStatus: string;
  paymentStatusLabel?: string;
  flagged?: boolean;
  flag?: {
    reason?: string;
    flaggedAt?: string;
    resolved?: boolean;
    resolvedAt?: string;
    note?: string;
  };
  cancellation?: {
    reason?: string;
    type?: string;
    cancelledAt?: string;
  };
  reported?: unknown;
  createdAt: string;
  updatedAt?: string;
  customer?: {
    id: string;
    name: string;
    email: string;
    image?: string;
    phone?: string;
  } | null;
  manager?: {
    id: string;
    name: string;
    email: string;
    image?: string;
    phone?: string;
    businessInfo?: { businessName?: string } | null;
  } | null;
  transactions: {
    id: string;
    transactionId?: string;
    amount: number;
    currency?: string;
    status: string;
    createdAt: string;
  }[];
}

const CANCELLABLE = ["Pending", "Confirmed"];

function DetailRow({
  icon: Icon,
  label,
  children,
}: {
  icon: typeof User;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-3">
      <Icon className="mt-0.5 size-4.5 shrink-0 text-burgundy-700" aria-hidden />
      <div className="min-w-0">
        <dt className="text-xs font-semibold uppercase tracking-wider text-ink-400">
          {label}
        </dt>
        <dd className="text-sm font-semibold text-ink-900">{children}</dd>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-border bg-card p-5 shadow-soft">
      <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-400">
        {title}
      </h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}

/**
 * Admin booking detail: the full record (customer, manager, package
 * snapshot, payment transactions, flag/cancellation history) plus the
 * flag / resolve / cancel-fraudulent actions. There is deliberately no
 * "mark as paid" — payment only settles through Stripe verification.
 */
export function BookingDetail({ id }: { id: string }) {
  const [flagOpen, setFlagOpen] = useState(false);
  const [resolveOpen, setResolveOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);

  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ["bookings", "detail", id],
    queryFn: () =>
      api
        .get(endpoints.admin.bookingDetail(id))
        .then((res) => unwrapOne<AdminBookingDetail>(res)),
  });

  if (isPending) {
    return (
      <div className="mx-auto max-w-3xl space-y-4" aria-busy="true">
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-28 w-full rounded-xl" />
        <Skeleton className="h-56 w-full rounded-xl" />
        <Skeleton className="h-40 w-full rounded-xl" />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="mx-auto max-w-3xl">
        <QueryError
          title="We couldn't load this booking"
          description="The record may have been removed, or the bookings service didn't respond."
          onRetry={() => void refetch()}
        />
      </div>
    );
  }

  const snapshot = data.packageSnapshot;
  const canCancel = CANCELLABLE.includes(data.status);
  const target: BookingTarget = {
    id: data.id,
    label: data.customerName || "the customer",
  };

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <Link
        href="/dashboard/admin/bookings"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-burgundy-700 hover:underline"
      >
        <ArrowLeft className="size-4" aria-hidden />
        All bookings
      </Link>

      {/* Header + admin actions */}
      <div className="rounded-xl border border-border bg-card p-5 shadow-soft sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-400">
              Booking #{data.id.slice(-8).toUpperCase()}
            </p>
            <h1 className="mt-1 font-display text-2xl font-semibold text-ink-900">
              {snapshot?.name ?? "Package"}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {data.customerName || "Customer"} · {data.eventType}
            </p>
          </div>
          <div className="flex flex-wrap justify-end gap-2">
            <StatusBadge status={data.status} />
            <StatusBadge status={data.paymentStatusLabel ?? data.paymentStatus} />
            {data.flagged ? (
              <Badge variant="destructive">
                <Flag className="size-3" aria-hidden /> Flagged
              </Badge>
            ) : null}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border pt-4">
          {data.flagged ? (
            <Button size="sm" variant="outline" onClick={() => setResolveOpen(true)}>
              <ShieldCheck className="mr-1.5 size-3.5" aria-hidden /> Resolve flag
            </Button>
          ) : (
            <Button size="sm" variant="outline" onClick={() => setFlagOpen(true)}>
              <Flag className="mr-1.5 size-3.5" aria-hidden /> Flag for review
            </Button>
          )}
          {canCancel ? (
            <Button size="sm" variant="destructive" onClick={() => setCancelOpen(true)}>
              <Ban className="mr-1.5 size-3.5" aria-hidden /> Cancel as fraudulent
            </Button>
          ) : (
            <p className="text-xs text-muted-foreground">
              Only Pending or Confirmed bookings can be cancelled as fraudulent.
            </p>
          )}
        </div>
      </div>

      {/* Core facts */}
      <Section title="Booking details">
        <dl className="grid gap-4 sm:grid-cols-2">
          <DetailRow icon={User} label="Customer">
            <span className="block">{data.customerName || "Customer"}</span>
            <span className="block text-xs font-normal text-muted-foreground">
              {data.customerEmail}
              {data.customer?.phone ? ` · ${data.customer.phone}` : ""}
            </span>
          </DetailRow>
          <DetailRow icon={Briefcase} label="Catering manager">
            {data.manager ? (
              <>
                <span className="block">{data.manager.name}</span>
                <span className="block text-xs font-normal text-muted-foreground">
                  {data.manager.businessInfo?.businessName || data.manager.email}
                </span>
              </>
            ) : (
              <span className="text-muted-foreground">Manager account no longer exists</span>
            )}
          </DetailRow>
          <DetailRow icon={CalendarDays} label="Event">
            <span className="block">{data.eventType}</span>
            <span className="block text-xs font-normal text-muted-foreground">
              {formatDate(data.eventDate)}
            </span>
          </DetailRow>
          <DetailRow icon={Users} label="Guests">
            {data.guestCount} guests
            {snapshot?.minGuests ? (
              <span className="block text-xs font-normal text-muted-foreground">
                Package minimum {snapshot.minGuests}
              </span>
            ) : null}
          </DetailRow>
          <DetailRow icon={MapPin} label="Venue">
            {data.location}
          </DetailRow>
          <DetailRow icon={Receipt} label="Order value">
            <span className="text-burgundy-700">{formatCurrency(data.totalAmount)}</span>
            {snapshot?.pricePerPerson ? (
              <span className="block text-xs font-normal text-muted-foreground">
                {formatCurrency(snapshot.pricePerPerson)} × {data.guestCount} guests
              </span>
            ) : null}
          </DetailRow>
        </dl>

        {data.specialInstructions ? (
          <div className="mt-4 rounded-lg bg-cream-100 p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-400">
              Special instructions
            </p>
            <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-ink-700">
              {data.specialInstructions}
            </p>
          </div>
        ) : null}
      </Section>

      {/* Package snapshot taken at booking time */}
      <Section title={`Package snapshot${snapshot?.categoryName ? ` · ${snapshot.categoryName}` : ""}`}>
        <div className="flex flex-col gap-4 sm:flex-row">
          {snapshot?.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={snapshot.image}
              alt=""
              className="h-28 w-full shrink-0 rounded-lg border border-border object-cover sm:w-40"
            />
          ) : null}
          <div className="min-w-0 flex-1">
            <p className="font-display text-base font-semibold text-ink-900">
              {snapshot?.name ?? "Package"}
            </p>
            {snapshot?.pricePerPerson ? (
              <p className="text-sm text-muted-foreground">
                {formatCurrency(snapshot.pricePerPerson)} per person
              </p>
            ) : null}
            {snapshot?.menuItems && snapshot.menuItems.length > 0 ? (
              <ul className="mt-2 flex flex-wrap gap-1.5">
                {snapshot.menuItems.map((item, index) => (
                  <li
                    key={`${item.name}-${index}`}
                    className="rounded-full border border-border bg-cream-50 px-2.5 py-0.5 text-xs text-ink-700"
                  >
                    {item.name}
                    {item.foodCategory ? (
                      <span className="text-ink-400"> · {item.foodCategory}</span>
                    ) : null}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-muted-foreground">No menu items in the snapshot.</p>
            )}
          </div>
        </div>
      </Section>

      {/* Payment transactions — never a manual "mark as paid" */}
      <Section title="Payment transactions">
        <div className="mb-3 flex items-center gap-2">
          <StatusBadge status={data.paymentStatusLabel ?? data.paymentStatus} />
          <span className="text-sm text-muted-foreground">
            {data.paymentStatus === "Paid"
              ? "Settled through Stripe."
              : "Pay-after-service — settled through Stripe verification."}
          </span>
        </div>
        {data.transactions && data.transactions.length > 0 ? (
          <div className="overflow-x-auto rounded-lg border border-border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Transaction</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.transactions.map((txn) => (
                  <TableRow key={txn.id}>
                    <TableCell className="font-mono text-xs text-ink-700">
                      {txn.transactionId || txn.id.slice(-10)}
                    </TableCell>
                    <TableCell className="text-right font-semibold text-ink-900">
                      {formatCurrency(txn.amount)}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={txn.status} />
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-muted-foreground">
                      {formatDate(txn.createdAt)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">No transactions on this booking yet.</p>
        )}
      </Section>

      {/* Fraud review history */}
      {data.flag ? (
        <Section title="Fraud review">
          <div className="space-y-2 text-sm">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={data.flag.resolved ? "success" : "destructive"}>
                {data.flag.resolved ? "Resolved" : "Open flag"}
              </Badge>
              {data.flag.flaggedAt ? (
                <span className="text-xs text-muted-foreground">
                  Flagged {formatDate(data.flag.flaggedAt)}
                </span>
              ) : null}
            </div>
            <p>
              <span className="font-semibold text-ink-900">Reason: </span>
              <span className="text-muted-foreground">{data.flag.reason || "—"}</span>
            </p>
            {data.flag.resolved && data.flag.resolvedAt ? (
              <p>
                <span className="font-semibold text-ink-900">Resolved {formatDate(data.flag.resolvedAt)}: </span>
                <span className="text-muted-foreground">{data.flag.note || "No note"}</span>
              </p>
            ) : null}
          </div>
        </Section>
      ) : null}

      {/* Cancellation history */}
      {data.cancellation ? (
        <Section title="Cancellation">
          <div className="space-y-2 text-sm">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="destructive">
                {data.cancellation.type === "fraudulent"
                  ? "Cancelled as fraudulent"
                  : "Cancelled"}
              </Badge>
              {data.cancellation.cancelledAt ? (
                <span className="text-xs text-muted-foreground">
                  {formatDate(data.cancellation.cancelledAt)}
                </span>
              ) : null}
            </div>
            <p>
              <span className="font-semibold text-ink-900">Reason: </span>
              <span className="text-muted-foreground">{data.cancellation.reason || "—"}</span>
            </p>
          </div>
        </Section>
      ) : null}

      <p className="text-xs text-muted-foreground">
        Created {formatDate(data.createdAt)}
        {data.updatedAt && data.updatedAt !== data.createdAt
          ? ` · Updated ${formatDate(data.updatedAt)}`
          : ""}{" "}
        — payment status is only ever changed by Stripe verification.
      </p>

      <FlagBookingDialog
        target={flagOpen ? target : null}
        onOpenChange={(open) => setFlagOpen(open)}
      />
      <ResolveFlagDialog
        target={resolveOpen ? target : null}
        onOpenChange={(open) => setResolveOpen(open)}
      />
      <CancelBookingDialog
        target={cancelOpen ? target : null}
        onOpenChange={(open) => setCancelOpen(open)}
      />
    </div>
  );
}
