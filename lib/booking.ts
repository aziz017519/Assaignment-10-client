import type { Booking } from "@/lib/types";

/**
 * Shared reads for booking records returned by GET /api/bookings and
 * GET /api/bookings/:id. Every helper tolerates old documents: the server
 * backfills missing fields on the way out (bookings/service.js
 * `hydrateBookings`/`present`), and these helpers guard the remaining edge
 * cases (empty strings, deleted packages, unrecorded values) so the UI shows
 * honest fallbacks instead of fake data.
 */

/** Stable id — the API returns `id`; older shapes used `_id`. */
export function bookingId(booking: Booking): string {
  return booking.id ?? booking._id ?? "";
}

/**
 * The REAL package name. The list response aliases it to `packageName`, but
 * edge responses only carry the snapshot or an embedded package. Returns an
 * empty string when nothing recorded a name (deleted package + no snapshot)
 * so callers can render an honest "unavailable" label instead of a generic
 * "Package" placeholder.
 */
export function bookingPackageName(booking: Booking): string {
  const embedded =
    typeof booking.package === "object" ? booking.package?.name : undefined;
  return (
    booking.packageName?.trim() ||
    booking.packageSnapshot?.name?.trim() ||
    embedded?.trim() ||
    ""
  );
}

/** Label used only when the server could not recover a package name. */
export const PACKAGE_NAME_UNAVAILABLE = "Package name unavailable";

/**
 * Booked guest count, or `null` when an old booking never recorded one
 * (the server recovers it from total ÷ unit price when it can).
 */
export function bookingGuests(booking: Booking): number | null {
  const guests = booking.guests ?? booking.guestCount;
  return typeof guests === "number" && Number.isFinite(guests) && guests > 0
    ? guests
    : null;
}

/**
 * Payment status helpers — the server's booking vocabulary is capitalized
 * ("Unpaid" | "Paid" | "Refunded"; see bookings/service.js
 * `normalizePaymentStatus`), so comparisons must not assume lowercase.
 */
export function isUnpaid(booking: Booking): boolean {
  return (booking.paymentStatus ?? "").trim().toLowerCase() === "unpaid";
}

export function isPaid(booking: Booking): boolean {
  const value = (booking.paymentStatus ?? "").trim().toLowerCase();
  return value === "paid" || value === "successful";
}

/**
 * Mirror of the EXISTING server cancellation rule (bookings/service.js
 * TRANSITIONS): only the booking's own customer may cancel, and only while
 * the booking is still Pending. The server re-checks both the transition and
 * ownership on PATCH /bookings/:id/status, so hiding the button is a UX
 * convenience — enforcement never depends on it. These views are already
 * role-scoped by the server (customers only receive their own bookings).
 */
export function canCancelBooking(booking: Booking): boolean {
  return booking.status === "Pending";
}
