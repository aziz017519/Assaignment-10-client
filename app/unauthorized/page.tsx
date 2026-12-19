"use client";

import Link from "next/link";
import { ShieldAlert, Home, ArrowLeft } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { CaterProMark } from "@/components/icons";

export default function UnauthorizedPage() {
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
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-saffron-50 text-saffron-700">
          <ShieldAlert className="h-10 w-10" aria-hidden />
        </div>
        <h1 className="mt-6 font-display text-3xl text-ink-900">
          You don&apos;t have access here
        </h1>
        <p className="mt-3 max-w-md text-muted-foreground">
          Your account doesn&apos;t have permission to open this area. If you
          believe this is a mistake, contact support or switch to the right
          account.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className={buttonVariants({ size: "lg" })}>
            <Home className="h-4 w-4" /> Back to Home
          </Link>
          <button
            type="button"
            onClick={() => history.back()}
            className={buttonVariants({ variant: "outline", size: "lg" })}
          >
            <ArrowLeft className="h-4 w-4" /> Go back
          </button>
        </div>
      </main>
    </div>
  );
}
