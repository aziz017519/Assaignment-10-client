import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/motion";

export function Cta() {
  return (
    <section className="pb-16 sm:pb-20">
      <div className="container-page">
        <Reveal>
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-burgundy-700 via-burgundy-800 to-burgundy-900 px-6 py-12 text-center shadow-lift sm:px-12 sm:py-16">
            <div
              aria-hidden
              className="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full bg-saffron-400/30 blur-2xl"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute -bottom-20 -left-10 size-64 rounded-full bg-cream-100/10 blur-2xl"
            />

            <div className="relative mx-auto max-w-2xl">
              <h2 className="font-display text-3xl font-semibold text-cream-50 sm:text-4xl">
                Ready to plan something delicious?
              </h2>
              <p className="mt-3 text-cream-100/85">
                Create a free account, save your favourite packages and book
                your date in under two minutes.
              </p>
              <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Button
                  asChild
                  size="lg"
                  className="bg-saffron-400 font-semibold text-ink-950 hover:bg-saffron-300"
                >
                  <Link href="/register">
                    Get started <ArrowRight className="ml-2 size-4" />
                  </Link>
                </Button>
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="border-cream-100/40 bg-transparent text-cream-50 hover:bg-cream-100/10 hover:text-cream-50"
                >
                  <Link href="/packages">Browse packages</Link>
                </Button>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
