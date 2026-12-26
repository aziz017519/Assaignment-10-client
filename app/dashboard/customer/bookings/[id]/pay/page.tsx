"use client";

import { use } from "react";
import Link from "next/link";
import { useQuery, useMutation } from "@tanstack/react-query";
import {
  ArrowLeft,
  CreditCard,
  Lock,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import { endpoints } from "@/lib/endpoints";
import { unwrapOne, type Booking } from "@/lib/types";
import { formatCurrency, formatDate } from "@/lib/utils";
import {
  PACKAGE_NAME_UNAVAILABLE,
  bookingGuests,
  bookingId,
  bookingPackageName,
  isPaid,
} from "@/lib/booking";
import { StatusBadge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { Spinner } from "@/components/ui/spinner";

interface CreateSessionResponse {
  url?: string;
  sessionId?: string;
  session_id?: string;
}

type MaybeRedirectableStripe = {
  redirectToCheckout?: (options: {
    sessionId: string;
  }) => Promise<{ error?: { message?: string } } | void>;
};

/**
 * Redirect the browser to Stripe Checkout.
 *
 * Preferred path: the hosted checkout URL returned by the server. When only
 * a session ID comes back we load stripe.js (if a publishable key is set)
 * and use its redirect helper when the installed version provides one.
 */
async function goToCheckout(payload: CreateSessionResponse) {
  if (payload.url) {
    window.location.href = payload.url;
    return;
  }

  const sessionId = payload.sessionId ?? payload.session_id;
  const publishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;

  if (sessionId && publishableKey) {
    const { loadStripe } = await import("@stripe/stripe-js");
    const stripe = (await loadStripe(publishableKey)) as
      | MaybeRedirectableStripe
      | null;
    const redirect = stripe?.redirectToCheckout;
    if (typeof redirect === "function") {
      const result = await redirect.call(stripe, { sessionId });
      if (result && result.error) throw new Error(result.error.message);
      return;
    }
  }

  throw new Error("The payment session could not be started.");
}

export default function BookingPayPage({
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

  const session = useMutation({
    mutationFn: () =>
      api.post<CreateSessionResponse>(
        endpoints.payments.createSession,
        { bookingId: id },
        { redirectOn403: false },
      ),
    onSuccess: (payload) => {
      void goToCheckout(payload).catch((error: unknown) => {
        toast.error(
          error instanceof Error ? error.message : "Couldn't start checkout",
        );
      });
    },
  });

  if (isLoading) {
    return (
      <div className="mx-auto max-w-lg space-y-4">
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-72 w-full" />
      </div>
    );
  }

  if (isError || !booking) {
    return (
      <div className="mx-auto max-w-lg">
        <EmptyState
          title="Booking not found"
          description="We couldn't find the booking you're trying to pay for."
          actionLabel="My bookings"
          actionHref="/dashboard/customer/bookings"
        />
      </div>
    );
  }

  const bookingIdValue = bookingId(booking);
  const packageName =
    bookingPackageName(booking) || PACKAGE_NAME_UNAVAILABLE;
  const alreadyPaid = isPaid(booking);

  return (
    <div className="mx-auto max-w-lg space-y-5">
      <Link
        href={`/dashboard/customer/bookings/${bookingIdValue}`}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-burgundy-700 hover:underline"
      >
        <ArrowLeft className="size-4" aria-hidden />
        Back to booking
      </Link>

      <div className="rounded-xl border border-border bg-card p-6 shadow-lift">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-400">
              Secure checkout
            </p>
            <h1 className="mt-1 font-display text-2xl font-semibold text-ink-900">
              {packageName}
            </h1>
          </div>
          <StatusBadge status={booking.paymentStatus} />
        </div>

        <dl className="mt-5 space-y-2.5 border-t border-border pt-4 text-sm">
          <div className="flex justify-between gap-3">
            <dt className="text-muted-foreground">Event date</dt>
            <dd className="font-semibold text-ink-900">
              {formatDate(booking.eventDate)}
              {booking.eventType ? (
                <span className="font-normal text-ink-700"> · {booking.eventType}</span>
              ) : null}
            </dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-muted-foreground">Guests</dt>
            <dd className="font-semibold text-ink-900">
              {bookingGuests(booking) ?? (
                <span className="font-normal text-muted-foreground">Not recorded</span>
              )}
            </dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-muted-foreground">Venue</dt>
            <dd className="max-w-[60%] truncate font-semibold text-ink-900">
              {booking.location}
            </dd>
          </div>
        </dl>

        <div className="mt-4 flex items-center justify-between rounded-lg bg-burgundy-50 p-4">
          <span className="text-sm font-semibold text-burgundy-800">
            Amount due
          </span>
          <span className="font-display text-2xl font-semibold text-burgundy-700">
            {formatCurrency(booking.totalAmount)}
          </span>
        </div>

        {alreadyPaid ? (
          <div className="mt-5 rounded-lg border border-herb-200 bg-herb-50 p-4 text-sm text-herb-700">
            <p className="flex items-center gap-2 font-semibold">
              <CheckCircle2 className="size-4" aria-hidden />
              This booking is already paid
            </p>
            <Link
              href={`/dashboard/customer/bookings/${bookingIdValue}`}
              className="mt-1 inline-block font-semibold underline underline-offset-2"
            >
              View booking
            </Link>
          </div>
        ) : (
          <>
            <Button
              size="lg"
              className="mt-5 w-full"
              onClick={() => session.mutate()}
              disabled={session.isPending}
            >
              {session.isPending ? (
                <>
                  <Spinner className="mr-2 size-4" /> Redirecting to Stripe…
                </>
              ) : (
                <>
                  <Lock className="mr-2 size-4" />
                  Pay {formatCurrency(booking.totalAmount)}
                </>
              )}
            </Button>

            <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
              <ShieldCheck className="size-3.5 text-herb-600" aria-hidden />
              Payments are processed by Stripe — we never see your card details.
            </p>
          </>
        )}
      </div>

      <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
        <CreditCard className="size-3.5" aria-hidden />
        Card, mobile banking and digital wallets accepted.
      </div>

      <div className="text-center">
        <Link
          href="/packages"
          className={buttonVariants({ variant: "ghost", size: "sm" })}
        >
          Not ready? Keep browsing packages
        </Link>
      </div>
    </div>
  );
}
