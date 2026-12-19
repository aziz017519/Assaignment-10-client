import Link from "next/link";
import { Compass, ArrowLeft, Home } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { CaterProMark } from "@/components/icons";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-cream-50">
      <header className="container-page flex h-16 items-center">
        <Link href="/" className="inline-flex items-center gap-2.5">
          <CaterProMark className="h-9 w-9" />
          <span className="font-display text-xl font-semibold text-ink-900">
            Cater<span className="text-burgundy-700">Pro</span>
          </span>
        </Link>
      </header>

      <main className="container-page flex flex-1 flex-col items-center justify-center py-20 text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-burgundy-50 text-burgundy-600">
          <Compass className="h-10 w-10" aria-hidden />
        </div>
        <p className="mt-6 font-display text-7xl font-semibold text-burgundy-700">404</p>
        <h1 className="mt-3 font-display text-2xl text-ink-900 sm:text-3xl">
          This table isn&apos;t set yet
        </h1>
        <p className="mt-3 max-w-md text-muted-foreground">
          The page you&apos;re looking for was moved, renamed or never existed.
          Let&apos;s get you back to something delicious.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className={buttonVariants({ size: "lg" })}>
            <Home className="h-4 w-4" /> Back to Home
          </Link>
          <Link
            href="/packages"
            className={buttonVariants({ variant: "outline", size: "lg" })}
          >
            <ArrowLeft className="h-4 w-4" /> Browse packages
          </Link>
        </div>
      </main>
    </div>
  );
}
