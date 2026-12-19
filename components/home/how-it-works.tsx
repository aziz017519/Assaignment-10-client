import Link from "next/link";
import {
  ChefHat,
  ClipboardList,
  CreditCard,
  PartyPopper,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Stagger, Reveal } from "@/components/motion";

const steps = [
  {
    icon: ChefHat,
    title: "Browse menus",
    description:
      "Explore verified caterers, compare packages and read real reviews from past events.",
  },
  {
    icon: ClipboardList,
    title: "Book your date",
    description:
      "Pick a date, tell us how many guests you are expecting and send a booking request in seconds.",
  },
  {
    icon: CreditCard,
    title: "Pay securely",
    description:
      "Confirm your order with a secure Stripe payment and track every update from your dashboard.",
  },
  {
    icon: PartyPopper,
    title: "Enjoy the event",
    description:
      "Your caterer handles shopping, preparation and service. You simply enjoy the celebration.",
  },
];

export function HowItWorks() {
  return (
    <section className="section">
      <div className="container-page">
        <Reveal className="mx-auto mb-12 max-w-2xl text-center">
          <span className="eyebrow">How it works</span>
          <h2 className="display-heading mt-4">
            From craving to celebration in four steps
          </h2>
          <p className="mt-3 text-ink-700">
            CaterPro keeps everything in one place — no phone tag, no guesswork,
            no surprise invoices.
          </p>
        </Reveal>

        <Stagger>
          <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, index) => (
              <li
                key={step.title}
                className="relative h-full rounded-xl border border-border bg-card p-6 shadow-soft"
              >
                <span className="font-display text-4xl font-semibold text-saffron-400">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div className="mt-4 inline-flex size-11 items-center justify-center rounded-full bg-burgundy-50 text-burgundy-700">
                  <step.icon className="size-5" aria-hidden />
                </div>
                <h3 className="mt-4 font-display text-lg font-semibold text-ink-900">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {step.description}
                </p>
              </li>
            ))}
          </ol>
        </Stagger>

        <Reveal className="mt-10 text-center">
          <Button asChild size="lg">
            <Link href="/packages">
              Start browsing <ArrowRight className="ml-2 size-4" />
            </Link>
          </Button>
        </Reveal>
      </div>
    </section>
  );
}
