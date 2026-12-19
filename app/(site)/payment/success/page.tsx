import { PaymentVerification } from "@/components/payments/payment-verification";

export const metadata = {
  title: "Payment status",
};

export default async function PaymentSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string; sessionid?: string; trx_id?: string }>;
}) {
  const params = await searchParams;
  const sessionId =
    params.session_id ?? params.sessionid ?? params.trx_id ?? "";

  return (
    <div className="section">
      <div className="container-page max-w-xl">
        <div className="rounded-xl border border-border bg-card p-6 shadow-soft sm:p-8">
          {sessionId ? (
            <PaymentVerification sessionId={sessionId} />
          ) : (
            <div className="py-6 text-center">
              <h1 className="font-display text-2xl font-semibold text-ink-900">
                Thanks — we&apos;re checking your payment
              </h1>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
                We didn&apos;t receive a session reference, so your booking will
                update automatically as soon as Stripe confirms it.
              </p>
              <a
                href="/dashboard/customer/bookings"
                className="mt-5 inline-flex h-10 items-center rounded-lg bg-burgundy-700 px-5 text-sm font-semibold text-cream-50 transition-colors hover:bg-burgundy-800"
              >
                View my bookings
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
