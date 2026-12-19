"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useMutation } from "@tanstack/react-query";
import { CheckCircle2, XCircle, Loader2, ArrowRight } from "lucide-react";
import { api } from "@/lib/api";
import { endpoints } from "@/lib/endpoints";
import { buttonVariants } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

type VerifyState = "verifying" | "success" | "failed";

/**
 * Stripe redirected here after checkout. We call the verify endpoint so the
 * server can confirm the signature and mark the booking as paid.
 */
export function PaymentVerification({ sessionId }: { sessionId: string }) {
  const [state, setState] = useState<VerifyState>("verifying");
  const started = useRef(false);

  const mutation = useMutation({
    mutationFn: () =>
      api.post(
        endpoints.payments.verify,
        { sessionId },
        { quiet: true, redirectOn403: false },
      ),
    onSuccess: () => setState("success"),
    onError: () => setState("failed"),
  });

  useEffect(() => {
    if (!sessionId || started.current) return;
    started.current = true;
    mutation.mutate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId]);

  if (state === "verifying") {
    return (
      <div className="flex flex-col items-center gap-3 py-10">
        <Loader2 className="size-8 animate-spin text-burgundy-700" aria-hidden />
        <p className="text-sm font-medium text-ink-700">
          Confirming your payment with Stripe…
        </p>
        <p className="text-xs text-muted-foreground">This only takes a moment.</p>
      </div>
    );
  }

  if (state === "success") {
    return (
      <div className="flex flex-col items-center gap-3 py-6 text-center">
        <span className="inline-flex size-16 items-center justify-center rounded-full bg-herb-50 text-herb-600">
          <CheckCircle2 className="size-8" aria-hidden />
        </span>
        <h1 className="font-display text-2xl font-semibold text-ink-900">
          Payment successful!
        </h1>
        <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
          Your booking is confirmed and the caterer has been notified. A
          receipt is waiting in your payments list.
        </p>
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          <Link href="/dashboard/customer/bookings" className={buttonVariants()}>
            View my bookings <ArrowRight className="ml-1.5 size-4" />
          </Link>
          <Link
            href="/dashboard/customer/payments"
            className={buttonVariants({ variant: "outline" })}
          >
            See receipts
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-3 py-6 text-center">
      <span className="inline-flex size-16 items-center justify-center rounded-full bg-red-50 text-destructive">
        <XCircle className="size-8" aria-hidden />
      </span>
      <h1 className="font-display text-2xl font-semibold text-ink-900">
        Payment couldn&apos;t be verified
      </h1>
      <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
        {mutation.error instanceof Error
          ? mutation.error.message
          : "We couldn't confirm this payment. If you were charged, don't worry — our team will reconcile it."}
      </p>
      <div className="mt-3 flex flex-wrap justify-center gap-2">
        <button
          type="button"
          onClick={() => mutation.mutate()}
          disabled={mutation.isPending}
          className={buttonVariants()}
        >
          {mutation.isPending ? (
            <>
              <Spinner className="mr-1.5 size-4" /> Retrying…
            </>
          ) : (
            "Try again"
          )}
        </button>
        <Link
          href="/dashboard/customer/bookings"
          className={buttonVariants({ variant: "outline" })}
        >
          Back to bookings
        </Link>
      </div>
      <Link
        href="/contact"
        className="mt-2 text-xs font-semibold text-burgundy-700 hover:underline"
      >
        Still stuck? Contact support
      </Link>
    </div>
  );
}
