import Link from "next/link";
import { MapPin, Phone, Mail, Clock } from "lucide-react";
import { FaXTwitter, FaFacebookF, FaInstagram, FaLinkedinIn } from "react-icons/fa6";
import { CaterProMark } from "@/components/icons";
import { NewsletterForm } from "@/components/layout/newsletter-form";

// Module scope keeps the value stable while prerendering.
const YEAR = new Date().getFullYear();

const QUICK_LINKS = [
  { href: "/", label: "Home" },
  { href: "/packages", label: "Catering Services" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
];

const RESOURCE_LINKS = [
  { href: "/packages", label: "Browse Packages" },
  { href: "/register", label: "Become a Partner" },
  { href: "/login", label: "Customer Login" },
  { href: "/dashboard/customer", label: "My Bookings" },
];

const SOCIALS = [
  { href: "https://x.com", label: "X", icon: FaXTwitter },
  { href: "https://facebook.com", label: "Facebook", icon: FaFacebookF },
  { href: "https://instagram.com", label: "Instagram", icon: FaInstagram },
  { href: "https://linkedin.com", label: "LinkedIn", icon: FaLinkedinIn },
];

export function Footer() {
  return (
    <footer className="mt-auto bg-burgundy-900 text-cream-100">
      <div className="container-page py-14">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12">
          {/* Brand */}
          <div className="lg:col-span-4">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <CaterProMark className="h-10 w-10" />
              <span className="font-display text-2xl font-semibold text-cream-50">
                Cater<span className="text-accent">Pro</span>
              </span>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-cream-200/80">
              CaterPro is the catering service management platform that connects
              hosts with trusted catering businesses — explore packages, book
              events and follow every stage from kitchen to celebration.
            </p>

            <div className="mt-5 flex gap-2.5">
              {SOCIALS.map(({ href, label, icon: Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="flex h-10 w-10 items-center justify-center rounded-lg border border-cream-100/20 text-cream-100/85 transition-all hover:-translate-y-0.5 hover:border-accent hover:text-accent"
                >
                  <Icon className="h-4.5 w-4.5" />
                </a>
              ))}
            </div>
          </div>

          {/* Quick links */}
          <nav aria-label="Quick links" className="lg:col-span-2">
            <h3 className="text-sm font-bold uppercase tracking-[0.16em] text-accent">
              Quick Links
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {QUICK_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-cream-100/80 transition-colors hover:text-accent"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Services / resources */}
          <nav aria-label="Services" className="lg:col-span-2">
            <h3 className="text-sm font-bold uppercase tracking-[0.16em] text-accent">
              Services
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {RESOURCE_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-cream-100/80 transition-colors hover:text-accent"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Contact */}
          <div className="lg:col-span-2">
            <h3 className="text-sm font-bold uppercase tracking-[0.16em] text-accent">
              Contact
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-cream-100/80">
              <li className="flex gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden />
                <span>12 Banani Road, Dhaka 1213, Bangladesh</span>
              </li>
              <li className="flex gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden />
                <a href="tel:+8801700000000" className="hover:text-accent">
                  +880 1700 000 000
                </a>
              </li>
              <li className="flex gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden />
                <a href="mailto:hello@caterpro.com" className="hover:text-accent">
                  hello@caterpro.com
                </a>
              </li>
              <li className="flex gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden />
                <span>Sat – Thu, 9:00 – 22:00</span>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div className="lg:col-span-2">
            <NewsletterForm />
          </div>
        </div>
      </div>

      <div className="border-t border-cream-100/15">
        <div className="container-page flex flex-col items-center justify-between gap-2 py-5 text-xs text-cream-200/70 sm:flex-row">
          <p>© {YEAR} CaterPro. All rights reserved.</p>
          <p className="flex gap-4">
            <Link href="/about" className="hover:text-accent">About</Link>
            <Link href="/contact" className="hover:text-accent">Contact</Link>
            <Link href="/packages" className="hover:text-accent">Services</Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
