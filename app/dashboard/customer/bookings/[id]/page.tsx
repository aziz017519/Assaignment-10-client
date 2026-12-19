"use client";

import { use } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowLeft,
  CalendarDays,
  MapPin,
  Users,
  Receipt,
  MessageSquareText,
} from "lucide-react";
import { api } from "@/lib/api";
import { endpoints } from "@/lib/endpoints";
import { unwrapOne, type Booking } from "@/lib/types";
import { formatCurrency, formatDate } from "@/lib/utils";
import { StatusBadge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { buttonVariants, Button } from "@/components/ui/button";
import { CancelBookingButton } from "@/components/bookings/cancel-booking-button";
import { ReviewDialog } from "@/components/bookings/review-dialog";

function DetailSkeleton() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-5 w-40" />
      <Skeleton className="h-40 w-full" />
      <Skeleton className="h-28 w-full" />
    </div>
  );
}

export default function CustomerBookingDetailPage({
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
      <div className="mx-auto max-w-3xl">
        <DetailSkeleton />
      </div>
    );
  }

  if (isError || !booking) {
    return (
      <div className="mx-auto max-w-3xl">
        <EmptyState
          title="Booking not found"
          description="This booking may have been removed, or you don't have access to it."
          actionLabel="Back to my bookings"
          actionHref="/dashboard/customer/bookings"
        />
      </div>
    );
  }

  const bookingId = booking.id ?? booking._id ?? "";
  const packageName =
    typeof booking.package === "object"
      ? booking.package?.name
      : booking.packageName ?? "Package";

  const canCancel =
    booking.status === "Pending" || booking.status === "Confirmed";
  const needsPayment =
    booking.paymentStatus === "unpaid" &&
    (booking.status === "Confirmed" || booking.status === "Preparation");
  const canReview = booking.status === "Completed";

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <Link
        href="/dashboard/customer/bookings"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-burgundy-700 hover:underline"
      >
        <ArrowLeft className="size-4" aria-hidden />
        My bookings
      </Link>

      {/* Status header */}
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

        <dl className="mt-5 grid gap-4 sm:grid-cols-2">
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
              <dd className="text-sm font-semibold text-ink-900">
                {booking.guests}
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
      </div>

      {/* Payment summary */}
      <div className="rounded-xl border border-border bg-card p-5 shadow-soft sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="inline-flex size-10 items-center justify-center rounded-full bg-burgundy-50 text-burgundy-700">
              <Receipt className="size-5" aria-hidden />
            </span>
            <span>
              <span className="block text-xs font-semibold uppercase tracking-wider text-ink-400">
                Order total
              </span>
              <span className="font-display text-2xl font-semibold text-burgundy-700">
                {formatCurrency(booking.totalAmount)}
              </span>
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {needsPayment ? (
              <Link
                href={`/dashboard/customer/bookings/${bookingId}/pay`}
                className={buttonVariants()}
              >
                Proceed to payment
              </Link>
            ) : null}
            {canReview ? (
              <ReviewDialog
                bookingId={bookingId}
                trigger={
                  <Button variant="outline">
                    <MessageSquareText className="mr-2 size-4" /> Leave a review
                  </Button>
                }
              />
            ) : null}
            {canCancel ? (
              <CancelBookingButton
                bookingId={bookingId}
                size="default"
                onDone={() => window.location.reload()}
              />
            ) : null}
          </div>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          Payment status: <strong className="text-ink-800">{booking.paymentStatus}</strong>
          {booking.paymentStatus === "unpaid" && !needsPayment
            ? " — payment unlocks once the caterer confirms your date."
            : ""}
        </p>
      </div>
    </div>
  );
}
