import Link from "next/link";
import { XCircle, ArrowRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";

export const metadata = {
  title: "Payment cancelled",
};

export default function PaymentCancelPage() {
  return (
    <div className="section">
      <div className="container-page max-w-xl">
        <div className="rounded-xl border border-border bg-card p-6 text-center shadow-soft sm:p-8">
          <span className="mx-auto inline-flex size-16 items-center justify-center rounded-full bg-saffron-50 text-saffron-700">
            <XCircle className="size-8" aria-hidden />
          </span>
          <h1 className="mt-4 font-display text-2xl font-semibold text-ink-900">
            Payment cancelled
          </h1>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
            No money has left your account. Your booking is still waiting for
            payment whenever you&apos;re ready to complete it.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <Link href="/dashboard/customer/bookings" className={buttonVariants()}>
              Back to my bookings <ArrowRight className="ml-1.5 size-4" />
            </Link>
            <Link
              href="/packages"
              className={buttonVariants({ variant: "outline" })}
            >
              Keep browsing
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
