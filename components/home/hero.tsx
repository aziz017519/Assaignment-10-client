import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Sparkles } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Stagger, Reveal } from "@/components/motion";

const HERO_IMAGE =
  "https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1600&q=80";

const STATS = [
  { value: "500+", label: "Events catered" },
  { value: "120+", label: "Catering partners" },
  { value: "4.9", label: "Average rating" },
  { value: "98%", label: "On-time delivery" },
];

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-cream-100">
      {/* soft texture */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.55]"
        style={{
          backgroundImage:
            "radial-gradient(circle at 12% 20%, rgba(249,168,49,0.28), transparent 42%), radial-gradient(circle at 88% 10%, rgba(117,26,54,0.16), transparent 45%)",
        }}
      />

      <div className="container-page relative grid items-center gap-12 py-16 sm:py-20 lg:grid-cols-2 lg:py-24">
        <Stagger className="max-w-xl">
          <span className="eyebrow">
            <Sparkles className="h-3.5 w-3.5" aria-hidden />
            Catering Service Management Platform
          </span>

          <h1 className="mt-5 font-display text-4xl leading-[1.08] tracking-tight text-ink-900 sm:text-5xl lg:text-6xl">
            Great events begin with{" "}
            <span className="relative whitespace-nowrap text-burgundy-700">
              great food
              <svg
                aria-hidden
                viewBox="0 0 200 12"
                className="absolute -bottom-2 left-0 h-3 w-full text-accent"
                preserveAspectRatio="none"
              >
                <path
                  d="M2 9C40 3 120 2 198 7"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h1>

          <p className="mt-6 text-lg leading-relaxed text-ink-700">
            CaterPro brings hosts and professional catering businesses together —
            explore curated packages, book your event in minutes and follow every
            stage from menu planning to the final toast.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/packages" className={buttonVariants({ size: "lg" })}>
              Explore Catering Services
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
            <Link
              href="/register"
              className={buttonVariants({ variant: "outline", size: "lg" })}
            >
              Become a Catering Partner
            </Link>
          </div>

          <dl className="mt-10 grid grid-cols-2 gap-5 sm:grid-cols-4">
            {STATS.map((stat) => (
              <div key={stat.label}>
                <dt className="order-2 text-xs font-semibold uppercase tracking-wider text-ink-400">
                  {stat.label}
                </dt>
                <dd className="font-display text-2xl font-semibold text-ink-900">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
        </Stagger>

        <Reveal delay={0.15} className="relative">
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-border shadow-lift lg:aspect-[5/4]">
            <Image
              src={HERO_IMAGE}
              alt="Chefs plating an elegant catering spread"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>

          <div className="absolute -bottom-5 left-4 hidden rounded-xl border border-border bg-card p-4 shadow-lift sm:block lg:-left-8">
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-400">
              Next event
            </p>
            <p className="mt-1 font-display text-base font-semibold text-ink-900">
              Wedding reception · 250 guests
            </p>
            <div className="mt-2 h-1.5 w-44 overflow-hidden rounded-full bg-cream-200">
              <div className="h-full w-3/4 rounded-full bg-accent" />
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
