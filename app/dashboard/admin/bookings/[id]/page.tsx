"use client";

import { use } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowLeft,
  CalendarDays,
  MapPin,
  Users,
  User,
  Receipt,
} from "lucide-react";
import { api } from "@/lib/api";
import { endpoints } from "@/lib/endpoints";
import { unwrapOne, type Booking } from "@/lib/types";
import { formatCurrency, formatDate } from "@/lib/utils";
import { StatusBadge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";

export default function AdminBookingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);

  const { data: booking, isLoading, isError } = useQuery({
    queryKey: ["bookings", "detail", id],
    queryFn: () =>
      api.get(endpoints.bookings.detail(id)).then((res) => unwrapOne<Booking>(res)),
  });

  if (isLoading) {
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  if (isError || !booking) {
    return (
      <div className="mx-auto max-w-3xl">
        <EmptyState
          title="Booking not found"
          description="The record may have been removed."
          actionLabel="Back to bookings"
          actionHref="/dashboard/admin/bookings"
        />
      </div>
    );
  }

  const bookingId = booking.id ?? booking._id ?? "";
  const packageName =
    booking.packageName ??
    (typeof booking.package === "object" ? booking.package?.name : undefined) ??
    "Package";
  const customerName =
    booking.customerName ??
    (typeof booking.customer === "object" ? booking.customer?.name : undefined) ??
    "Customer";

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <Link
        href="/dashboard/admin/bookings"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-burgundy-700 hover:underline"
      >
        <ArrowLeft className="size-4" aria-hidden />
        All bookings
      </Link>

      <div className="rounded-xl border border-border bg-card p-5 shadow-soft sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-400">
              Booking #{bookingId.slice(-8).toUpperCase()}
            </p>
            <h1 className="mt-1 font-display text-2xl font-semibold text-ink-900">
              {packageName}
            </h1>
          </div>
          <div className="flex flex-wrap justify-end gap-2">
            <StatusBadge status={booking.status} />
            <StatusBadge status={booking.paymentStatus} />
          </div>
        </div>

        <dl className="mt-5 grid gap-4 border-t border-border pt-5 sm:grid-cols-2">
          <div className="flex items-start gap-3">
            <User className="mt-0.5 size-4.5 shrink-0 text-burgundy-700" aria-hidden />
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-ink-400">
                Customer
              </dt>
              <dd className="text-sm font-semibold text-ink-900">{customerName}</dd>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <CalendarDays className="mt-0.5 size-4.5 shrink-0 text-burgundy-700" aria-hidden />
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-ink-400">
                Event
              </dt>
              <dd className="text-sm font-semibold text-ink-900">
                {booking.eventType} · {formatDate(booking.eventDate)}
              </dd>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Users className="mt-0.5 size-4.5 shrink-0 text-burgundy-700" aria-hidden />
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-ink-400">
                Guests
              </dt>
              <dd className="text-sm font-semibold text-ink-900">{booking.guests}</dd>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Receipt className="mt-0.5 size-4.5 shrink-0 text-burgundy-700" aria-hidden />
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-ink-400">
                Order value
              </dt>
              <dd className="text-sm font-semibold text-burgundy-700">
                {formatCurrency(booking.totalAmount)}
              </dd>
            </div>
          </div>
          <div className="flex items-start gap-3 sm:col-span-2">
            <MapPin className="mt-0.5 size-4.5 shrink-0 text-burgundy-700" aria-hidden />
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-ink-400">
                Venue
              </dt>
              <dd className="text-sm font-semibold text-ink-900">
                {booking.location}
              </dd>
            </div>
          </div>
        </dl>

        {booking.specialInstructions ? (
          <div className="mt-4 rounded-lg bg-cream-100 p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-400">
              Special instructions
            </p>
            <p className="mt-1 text-sm leading-relaxed text-ink-700">
              {booking.specialInstructions}
            </p>
          </div>
        ) : null}

        <p className="mt-4 text-xs text-muted-foreground">
          Read-only view — status changes are made by the caterer or the
          customer.
        </p>
      </div>
    </div>
  );
}
