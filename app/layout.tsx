import type { Metadata, Viewport } from "next";
import { Fraunces, Plus_Jakarta_Sans } from "next/font/google";
import { Providers } from "@/components/providers";
import { Toaster } from "@/components/ui/toaster";
import "./globals.css";

const display = Fraunces({
  variable: "--font-display-face",
  subsets: ["latin"],
  display: "swap",
  axes: ["opsz"],
});

const body = Plus_Jakarta_Sans({
  variable: "--font-body",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  // Absolute base for og:image / canonical URLs. Falls back to Next's default
  // when unset instead of hardcoding localhost.
  metadataBase: process.env.NEXT_PUBLIC_APP_URL
    ? new URL(process.env.NEXT_PUBLIC_APP_URL)
    : undefined,
  title: {
    default: "CaterPro — Catering Service Management Platform",
    template: "%s | CaterPro",
  },
  description:
    "CaterPro connects hosts with professional catering businesses. Explore packages, book events, manage bookings and grow your catering business.",
  keywords: [
    "catering",
    "catering service",
    "event catering",
    "catering packages",
    "CaterPro",
  ],
  openGraph: {
    title: "CaterPro — Catering Service Management Platform",
    description:
      "Discover catering packages, book your event and manage everything in one place.",
    type: "website",
    siteName: "CaterPro",
  },
};

export const viewport: Viewport = {
  themeColor: "#751a36",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${display.variable} ${body.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <a href="#main-content" className="skip-link">
          Skip to content
        </a>
        <Providers>{children}</Providers>
        <Toaster />
      </body>
    </html>
  );
}
