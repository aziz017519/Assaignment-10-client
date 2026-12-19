import Link from "next/link";
import Image from "next/image";
import { ChefHat } from "lucide-react";
import type { ReactNode } from "react";

// Evaluated once at module scope so the value is stable while prerendering.
const YEAR = new Date().getFullYear();

/**
 * Shared shell for /login, /register and the other auth screens:
 * a two-panel layout with a warm brand panel and the form card.
 */
export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      {/* Brand panel */}
      <aside className="relative hidden w-full overflow-hidden bg-burgundy-800 lg:flex lg:w-[44%] xl:w-[46%]">
        <Image
          src="https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=1400&q=80"
          alt="Elegant catering buffet"
          fill
          priority
          sizes="46vw"
          className="object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-burgundy-900/90 via-burgundy-800/80 to-burgundy-950/95" />
        <div className="relative z-10 flex flex-col justify-between p-10 xl:p-14">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent text-ink-950 shadow-glow">
              <ChefHat className="h-5 w-5" aria-hidden />
            </span>
            <span className="font-display text-2xl font-semibold text-cream-50">
              Cater<span className="text-accent">Pro</span>
            </span>
          </Link>

          <div className="max-w-md">
            <span className="inline-flex items-center rounded-full border border-cream-100/30 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-saffron-200">
              Catering Service Management
            </span>
            <h2 className="mt-5 font-display text-3xl leading-tight text-cream-50 xl:text-4xl">
              Every great event deserves a great plate.
            </h2>
            <p className="mt-4 text-cream-200/85">
              Discover curated catering packages, book your event in minutes and
              track everything — from menu to payment — in one dashboard.
            </p>
          </div>

          <p className="text-sm text-cream-200/70">
            © {YEAR} CaterPro. Crafted for hosts, managers
            and food businesses.
          </p>
        </div>
      </aside>

      {/* Form panel */}
      <main className="flex flex-1 items-center justify-center bg-cream-50 px-4 py-10 sm:px-8">
        <div className="w-full max-w-md">
          <Link
            href="/"
            className="mb-8 inline-flex items-center gap-2 font-display text-xl font-semibold text-burgundy-700 lg:hidden"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent text-ink-950">
              <ChefHat className="h-5 w-5" aria-hidden />
            </span>
            CaterPro
          </Link>
          {children}
        </div>
      </main>
    </div>
  );
}
