import Link from "next/link";
import { ChefHat, ArrowRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";

/**
 * Temporary landing placeholder — the full Home page is built in phase 6.
 */
export default function HomePage() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center bg-gradient-to-b from-cream-100 to-cream-50 px-6 py-24 text-center">
      <span className="eyebrow">Catering Service Management Platform</span>
      <ChefHat className="mt-6 h-14 w-14 text-burgundy-700" aria-hidden />
      <h1 className="mt-5 max-w-2xl font-display text-4xl leading-tight text-ink-900 sm:text-5xl">
        Great events begin with <span className="text-burgundy-700">great food</span>.
      </h1>
      <p className="mt-4 max-w-xl text-lg text-ink-700">
        CaterPro is being plated up — exploring packages, bookings and dashboards
        lands next.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link href="/packages" className={buttonVariants({ size: "lg" })}>
          Explore Catering Services <ArrowRight className="h-4 w-4" />
        </Link>
        <Link href="/register" className={buttonVariants({ variant: "outline", size: "lg" })}>
          Become a Catering Partner
        </Link>
      </div>
    </main>
  );
}
