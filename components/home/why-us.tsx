import {
  BadgeCheck,
  ShieldCheck,
  Wallet,
  Headphones,
  Star,
} from "lucide-react";
import { Stagger, Reveal } from "@/components/motion";

const benefits = [
  {
    icon: BadgeCheck,
    title: "Verified caterers",
    description:
      "Every manager goes through identity and business verification before going live.",
  },
  {
    icon: Wallet,
    title: "Transparent pricing",
    description:
      "See per-person rates and estimated totals up front — no hidden charges later.",
  },
  {
    icon: ShieldCheck,
    title: "Secure payments",
    description:
      "Payments are processed by Stripe with full PCI compliance and instant receipts.",
  },
  {
    icon: Star,
    title: "Real reviews",
    description:
      "Only customers who actually booked can rate a package, so reviews stay honest.",
  },
  {
    icon: Headphones,
    title: "Human support",
    description:
      "Our support team is one message away before, during and after your event.",
  },
];

export function WhyUs() {
  return (
    <section className="relative overflow-hidden bg-burgundy-800 py-16 text-cream-50 sm:py-20">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-saffron-400/20 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-32 -left-24 size-80 rounded-full bg-cream-100/10 blur-3xl"
      />

      <div className="container-page relative">
        <Reveal className="max-w-2xl">
          <span className="eyebrow border-saffron-400/40 bg-saffron-400/15 text-saffron-200">
            Why CaterPro
          </span>
          <h2 className="display-heading mt-4 text-cream-50">
            Built for hosts who care about every detail
          </h2>
          <p className="mt-3 text-cream-100/85">
            Whether it is a 20-person dinner or a 500-guest wedding, CaterPro
            gives you the tooling to plan, book and track catering without the
            usual stress.
          </p>
        </Reveal>

        <Stagger className="mt-10">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
            {benefits.map((benefit) => (
              <div
                key={benefit.title}
                className="h-full rounded-xl border border-cream-100/20 bg-cream-100/5 p-5"
              >
                <div className="inline-flex size-10 items-center justify-center rounded-full bg-saffron-400/20 text-saffron-300">
                  <benefit.icon className="size-5" aria-hidden />
                </div>
                <h3 className="mt-4 font-display text-base font-semibold text-cream-50">
                  {benefit.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-cream-100/80">
                  {benefit.description}
                </p>
              </div>
            ))}
          </div>
        </Stagger>
      </div>
    </section>
  );
}
