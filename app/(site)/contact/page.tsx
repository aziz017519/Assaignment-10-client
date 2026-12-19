import Image from "next/image";
import Link from "next/link";
import { Mail, Phone, MapPin, Clock, MessageCircle } from "lucide-react";
import { Stagger, Reveal } from "@/components/motion";
import { ContactForm } from "@/components/contact/contact-form";
import { buttonVariants } from "@/components/ui/button";

export const metadata = {
  title: "Contact Us",
  description:
    "Questions about a booking, a package or becoming a CaterPro catering partner? Reach out — we reply within one business day.",
};

const CONTACT_INFO = [
  {
    icon: Mail,
    label: "Email",
    value: "hello@caterpro.example",
    href: "mailto:hello@caterpro.example",
  },
  {
    icon: Phone,
    label: "Phone",
    value: "+880 1700 000000",
    href: "tel:+8801700000000",
  },
  {
    icon: MapPin,
    label: "Office",
    value: "House 12, Road 5, Dhanmondi, Dhaka 1205",
    href: undefined,
  },
  {
    icon: Clock,
    label: "Support hours",
    value: "Sat – Thu, 9:00 AM – 8:00 PM (BST)",
    href: undefined,
  },
];

export default function ContactPage() {
  return (
    <>
      {/* Hero */}
      <section className="bg-cream-100 py-14 sm:py-16">
        <div className="container-page text-center">
          <Reveal className="mx-auto max-w-2xl">
            <span className="eyebrow justify-center">
              <MessageCircle className="h-3.5 w-3.5" aria-hidden />
              Get in touch
            </span>
            <h1 className="display-heading mt-4">
              We&apos;d love to hear about your event
            </h1>
            <p className="mt-4 text-lg leading-relaxed text-ink-700">
              Booking questions, package customisations, partnership
              enquiries — send us a message and we reply within one business
              day.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Details + form */}
      <section className="section">
        <div className="container-page grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
          <Stagger className="space-y-4">
            {CONTACT_INFO.map((item) => (
              <div
                key={item.label}
                className="flex items-start gap-4 rounded-xl border border-border bg-card p-5 shadow-soft"
              >
                <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-burgundy-50 text-burgundy-700">
                  <item.icon className="size-5" aria-hidden />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-wider text-ink-400">
                    {item.label}
                  </p>
                  {item.href ? (
                    <a
                      href={item.href}
                      className="mt-1 block font-semibold text-ink-900 hover:text-burgundy-700"
                    >
                      {item.value}
                    </a>
                  ) : (
                    <p className="mt-1 font-semibold text-ink-900">{item.value}</p>
                  )}
                </div>
              </div>
            ))}

            <div className="rounded-xl border border-saffron-200 bg-saffron-50 p-5">
              <p className="font-display text-base font-semibold text-ink-900">
                Are you a catering business?
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-700">
                Join CaterPro to list your packages, manage bookings and get
                paid online. Registration takes a few minutes.
              </p>
              <Link
                href="/register"
                className={`${buttonVariants({ variant: "outline", size: "sm" })} mt-3 bg-card`}
              >
                Become a partner
              </Link>
            </div>

            <div className="relative hidden overflow-hidden rounded-xl border border-border shadow-soft aspect-[4/3] sm:block">
              <Image
                src="https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1000&q=80"
                alt="A warm restaurant dining room set for an event"
                fill
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="object-cover"
              />
            </div>
          </Stagger>

          <Reveal delay={0.1}>
            <ContactForm />
          </Reveal>
        </div>
      </section>
    </>
  );
}
