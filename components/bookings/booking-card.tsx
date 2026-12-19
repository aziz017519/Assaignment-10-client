"use client";

import Link from "next/link";
import { CalendarDays, MapPin, Users, ArrowRight } from "lucide-react";
import type { Booking } from "@/lib/types";
import { formatCurrency, formatDate } from "@/lib/utils";
import { StatusBadge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { CancelBookingButton } from "@/components/bookings/cancel-booking-button";

const CANCELLABLE: Booking["status"][] = ["Pending", "Confirmed"];

/** Card used in the customer's "My bookings" list. */
export function BookingCard({
  booking,
  onMutated,
}: {
  booking: Booking;
  onMutated?: () => void;
}) {
  const id = booking.id ?? booking._id ?? "";
  const packageName =
    typeof booking.package === "object"
      ? booking.package?.name
      : booking.packageName ?? "Package";

  const canCancel = CANCELLABLE.includes(booking.status);
  const needsPayment =
    booking.paymentStatus === "unpaid" &&
    (booking.status === "Confirmed" || booking.status === "Preparation");

  return (
    <article className="flex h-full flex-col rounded-xl border border-border bg-card p-5 shadow-soft">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-display text-lg font-semibold text-ink-900">
            {packageName}
          </h3>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Booked {formatDate(booking.createdAt)}
          </p>
        </div>
        <div className="flex flex-wrap justify-end gap-2">
          <StatusBadge status={booking.status} />
          <StatusBadge status={booking.paymentStatus} />
        </div>
      </div>

      <dl className="mt-4 grid flex-1 grid-cols-1 gap-2.5 text-sm sm:grid-cols-2">
        <div className="flex items-center gap-2 text-ink-700">
          <CalendarDays className="size-4 shrink-0 text-burgundy-700" aria-hidden />
          <span>
            {booking.eventType} · <strong className="font-semibold">{formatDate(booking.eventDate)}</strong>
          </span>
        </div>
        <div className="flex items-center gap-2 text-ink-700">
          <Users className="size-4 shrink-0 text-burgundy-700" aria-hidden />
          {booking.guests} guests
        </div>
        <div className="flex items-center gap-2 text-ink-700 sm:col-span-2">
          <MapPin className="size-4 shrink-0 text-burgundy-700" aria-hidden />
          <span className="truncate">{booking.location}</span>
        </div>
      </dl>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
        <span>
          <span className="block text-[11px] font-semibold uppercase tracking-wider text-ink-400">
            Total
          </span>
          <span className="font-display text-lg font-semibold text-burgundy-700">
            {formatCurrency(booking.totalAmount)}
          </span>
        </span>

        <div className="flex flex-wrap items-center gap-2">
          {needsPayment ? (
            <Link
              href={`/dashboard/customer/bookings/${id}/pay`}
              className={buttonVariants({ size: "sm" })}
            >
              Pay now
            </Link>
          ) : null}
          {canCancel ? (
            <CancelBookingButton bookingId={id} onDone={onMutated} />
          ) : null}
          <Link
            href={`/dashboard/customer/bookings/${id}`}
            className={buttonVariants({ variant: "ghost", size: "sm" })}
          >
            Details <ArrowRight className="ml-1 size-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
