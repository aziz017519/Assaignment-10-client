"use client";

import { use } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowLeft,
  CalendarCheck,
  CalendarDays,
  MapPin,
  Users,
  Receipt,
  MessageSquareText,
  AlertTriangle,
} from "lucide-react";
import { api, ApiError } from "@/lib/api";
import { endpoints } from "@/lib/endpoints";
import { unwrapOne, type Booking } from "@/lib/types";
import { formatCurrency, formatDate } from "@/lib/utils";
import {
  PACKAGE_NAME_UNAVAILABLE,
  bookingGuests,
  bookingId,
  bookingPackageName,
  canCancelBooking,
  isUnpaid,
} from "@/lib/booking";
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

  const { data: booking, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["bookings", "detail", id],
    queryFn: () =>
      // redirectOn403:false — a foreign booking shows the friendly
      // "no access" state below instead of bouncing to /unauthorized.
      api
        .get(endpoints.bookings.detail(id), { redirectOn403: false })
        .then((res) => unwrapOne<Booking>(res)),
  });

  if (isLoading) {
    return (
      <div className="mx-auto max-w-3xl">
        <DetailSkeleton />
      </div>
    );
  }

  // 401/403/404 mean "not yours or gone" — retrying won't help; anything
  // else (network, 5xx) is transient and worth a retry.
  const clientError =
    isError && error instanceof ApiError && error.status >= 400 && error.status < 500;

  if (isError || !booking) {
    return (
      <div className="mx-auto max-w-3xl">
        <EmptyState
          icon={isError && !clientError ? AlertTriangle : undefined}
          title={
            clientError || !isError ? "Booking not found" : "Couldn't load this booking"
          }
          description={
            clientError || !isError
              ? "This booking may have been removed, or you don't have access to it."
              : "Something went wrong while fetching this booking. Check your connection and try again."
          }
          actionLabel={clientError || !isError ? "Back to my bookings" : "Try again"}
          {...(clientError || !isError
            ? { actionHref: "/dashboard/customer/bookings" }
            : { onAction: () => void refetch() })}
        />
      </div>
    );
  }

  const bookingIdValue = bookingId(booking);
  const packageName =
    bookingPackageName(booking) || PACKAGE_NAME_UNAVAILABLE;
  const guests = bookingGuests(booking);
  const snapshot = booking.packageSnapshot;

  // Server rule (bookings/service.js): own customer + status Pending only.
  const canCancel = canCancelBooking(booking);
  const needsPayment =
    isUnpaid(booking) &&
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
              Booking #{bookingIdValue.slice(-8).toUpperCase()}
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
            <CalendarCheck className="mt-0.5 size-4.5 shrink-0 text-burgundy-700" aria-hidden />
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-ink-400">
                Booked on
              </dt>
              <dd className="text-sm font-semibold text-ink-900">
                {formatDate(booking.createdAt)}
              </dd>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <CalendarDays className="mt-0.5 size-4.5 shrink-0 text-burgundy-700" aria-hidden />
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-ink-400">
                Event date
              </dt>
              <dd className="text-sm font-semibold text-ink-900">
                {formatDate(booking.eventDate)}
                {booking.eventType ? (
                  <span className="font-normal text-ink-700"> · {booking.eventType}</span>
                ) : null}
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
                {guests === null ? (
                  <span className="font-normal text-muted-foreground">
                    Not recorded for this booking
                  </span>
                ) : (
                  guests
                )}
              </dd>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Receipt className="mt-0.5 size-4.5 shrink-0 text-burgundy-700" aria-hidden />
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-ink-400">
                Package
              </dt>
              <dd className="text-sm font-semibold text-ink-900">
                {snapshot?.categoryName || "—"}
                {snapshot?.pricePerPerson ? (
                  <span className="font-normal text-ink-700">
                    {" "}
                    · {formatCurrency(snapshot.pricePerPerson)} per person
                  </span>
                ) : null}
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
                {booking.location || "Not recorded"}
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
                href={`/dashboard/customer/bookings/${bookingIdValue}/pay`}
                className={buttonVariants()}
              >
                Proceed to payment
              </Link>
            ) : null}
            {canReview ? (
              <ReviewDialog
                bookingId={bookingIdValue}
                trigger={
                  <Button variant="outline">
                    <MessageSquareText className="mr-2 size-4" /> Leave a review
                  </Button>
                }
              />
            ) : null}
            {canCancel ? (
              <CancelBookingButton
                bookingId={bookingIdValue}
                size="default"
                onDone={() => void refetch()}
              />
            ) : null}
          </div>
        </div>

        {snapshot?.pricePerPerson && guests !== null ? (
          <p className="mt-3 text-xs text-muted-foreground">
            {formatCurrency(snapshot.pricePerPerson)} per person × {guests} guests
          </p>
        ) : null}
        <p className="mt-3 text-xs text-muted-foreground">
          Payment status: <strong className="text-ink-800">{booking.paymentStatus}</strong>
          {isUnpaid(booking) && !needsPayment
            ? " — payment unlocks once the caterer confirms your date."
            : ""}
        </p>
      </div>

      {booking.cancellation ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-5 sm:p-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-red-700">
            Cancellation
          </p>
          <p className="mt-1 text-sm leading-relaxed text-ink-800">
            {booking.cancellation.reason || "This booking was cancelled."}
          </p>
          {booking.cancellation.cancelledAt ? (
            <p className="mt-1 text-xs text-muted-foreground">
              Cancelled on {formatDate(booking.cancellation.cancelledAt)}
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
