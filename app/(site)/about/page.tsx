import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  HandHeart,
  Lightbulb,
  Leaf,
  ShieldCheck,
} from "lucide-react";
import { Stagger, Reveal } from "@/components/motion";
import { buttonVariants } from "@/components/ui/button";
import { Cta } from "@/components/home/cta";

export const metadata = {
  title: "About Us",
  description:
    "CaterPro connects hosts with verified catering partners — learn the story, mission and values behind the platform.",
};

const STORY_IMAGE =
  "https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=1400&q=80";
const KITCHEN_IMAGE =
  "https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=1200&q=80";

const VALUES = [
  {
    icon: Lightbulb,
    title: "Craft first",
    description:
      "We curate catering partners for menu quality and service reliability, not just volume — every listing is reviewed before it goes live.",
  },
  {
    icon: ShieldCheck,
    title: "Honest by default",
    description:
      "Per-person pricing, minimum guest counts and estimated totals are always shown up front, and reviews only come from real bookings.",
  },
  {
    icon: Leaf,
    title: "Thoughtful sourcing",
    description:
      "We encourage seasonal menus and local suppliers so events taste better and leave a lighter footprint.",
  },
  {
    icon: HandHeart,
    title: "People over process",
    description:
      "From the first enquiry to the final toast, a human support team is one message away for hosts and partners alike.",
  },
];

const TIMELINE = [
  {
    period: "The idea",
    title: "A spreadsheet and a wedding",
    description:
      "Planning a 300-guest wedding catering meant dozens of calls and quote chasing. CaterPro started as a simple way to keep every quote in one place.",
  },
  {
    period: "The platform",
    title: "Verified partners join",
    description:
      "Catering businesses onboarded with verification, structured menus and transparent pricing — hosts could finally compare like for like.",
  },
  {
    period: "Today",
    title: "End-to-end event catering",
    description:
      "Bookings, status tracking, secure Stripe payments, reviews and analytics — everything an event's catering needs, in one dashboard.",
  },
];

export default function AboutPage() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-cream-100">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            backgroundImage:
              "radial-gradient(circle at 85% 20%, rgba(249,168,49,0.28), transparent 45%), radial-gradient(circle at 10% 90%, rgba(117,26,54,0.14), transparent 42%)",
          }}
        />
        <div className="container-page relative grid items-center gap-12 py-16 sm:py-20 lg:grid-cols-2">
          <Stagger className="max-w-xl">
            <span className="eyebrow">Our story</span>
            <h1 className="mt-5 font-display text-4xl leading-[1.08] tracking-tight text-ink-900 sm:text-5xl">
              Catering, organised{" "}
              <span className="text-burgundy-700">beautifully</span>
            </h1>
            <p className="mt-6 text-lg leading-relaxed text-ink-700">
              CaterPro was built by a team who spent too many evenings chasing
              quotes over WhatsApp. We believed hosts deserved better than
              scattered spreadsheets — and catering partners deserved a stage
              that shows off their craft.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/packages" className={buttonVariants({ size: "lg" })}>
                Explore catering services
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
              <Link
                href="/contact"
                className={buttonVariants({ variant: "outline", size: "lg" })}
              >
                Talk to our team
              </Link>
            </div>
          </Stagger>

          <Reveal delay={0.15}>
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-border shadow-lift">
              <Image
                src={STORY_IMAGE}
                alt="A beautifully set catering table ready for guests"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </Reveal>
        </div>
      </section>

      {/* Mission */}
      <section className="section">
        <div className="container-page grid items-center gap-12 lg:grid-cols-2">
          <Reveal>
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-border shadow-soft">
              <Image
                src={KITCHEN_IMAGE}
                alt="Chefs preparing dishes in a professional kitchen"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <span className="eyebrow">Our mission</span>
            <h2 className="display-heading mt-4">
              Make great catering effortless for everyone involved
            </h2>
            <div className="prose-quiet mt-4 space-y-4 text-ink-700">
              <p>
                For hosts, that means discovering trusted caterers, comparing
                packages honestly and booking an event in minutes — then
                following every stage from menu planning to the final toast.
              </p>
              <p>
                For catering partners, it means a storefront, a booking
                pipeline, payments and reviews in one dashboard, so they can
                spend more time cooking and less time on admin.
              </p>
            </div>

            <dl className="mt-8 grid grid-cols-2 gap-5 sm:grid-cols-4">
              {[
                { value: "500+", label: "Events catered" },
                { value: "120+", label: "Catering partners" },
                { value: "4.9", label: "Average rating" },
                { value: "98%", label: "On-time delivery" },
              ].map((stat) => (
                <div key={stat.label}>
                  <dd className="font-display text-2xl font-semibold text-ink-900">
                    {stat.value}
                  </dd>
                  <dt className="mt-1 text-xs font-semibold uppercase tracking-wider text-ink-400">
                    {stat.label}
                  </dt>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </section>

      {/* Values */}
      <section className="bg-cream-100 py-16 sm:py-20">
        <div className="container-page">
          <Reveal className="max-w-2xl">
            <span className="eyebrow">What we value</span>
            <h2 className="display-heading mt-4">Principles we cook by</h2>
          </Reveal>

          <Stagger className="mt-10">
            <div className="grid gap-6 sm:grid-cols-2">
              {VALUES.map((value) => (
                <div
                  key={value.title}
                  className="h-full rounded-xl border border-border bg-card p-6 shadow-soft"
                >
                  <div className="inline-flex size-10 items-center justify-center rounded-full bg-burgundy-50 text-burgundy-700">
                    <value.icon className="size-5" aria-hidden />
                  </div>
                  <h3 className="mt-4 font-display text-lg font-semibold text-ink-900">
                    {value.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-700">
                    {value.description}
                  </p>
                </div>
              ))}
            </div>
          </Stagger>
        </div>
      </section>

      {/* Timeline */}
      <section className="section">
        <div className="container-page">
          <Reveal className="max-w-2xl">
            <span className="eyebrow">How we got here</span>
            <h2 className="display-heading mt-4">From one wedding to many</h2>
          </Reveal>

          <Stagger className="mt-10">
            <ol className="grid gap-6 md:grid-cols-3">
              {TIMELINE.map((step, index) => (
                <li
                  key={step.title}
                  className="relative h-full rounded-xl border border-border bg-card p-6 shadow-soft"
                >
                  <span className="font-display text-sm font-semibold uppercase tracking-wider text-saffron-700">
                    {step.period}
                  </span>
                  <p className="mt-3 font-display text-xl font-semibold text-ink-900">
                    <span className="text-burgundy-300">0{index + 1}</span>{" "}
                    {step.title}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-ink-700">
                    {step.description}
                  </p>
                </li>
              ))}
            </ol>
          </Stagger>
        </div>
      </section>

      <Cta />
    </>
  );
}
