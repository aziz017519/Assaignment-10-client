import Link from "next/link";
import { KeyRound, Mail } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";

export const metadata = {
  title: "Forgot password — CaterPro",
};

/**
 * Password-reset help screen.
 *
 * Self-service email resets are not enabled (no mail provider is configured on
 * the Better Auth server), so this page explains how to get a reset instead of
 * pretending to send a link. It also keeps the "Forgot password?" link on the
 * sign-in form from landing on a 404.
 */
export default function ForgotPasswordPage() {
  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-soft sm:p-8">
      <span className="inline-flex size-11 items-center justify-center rounded-xl bg-burgundy-50 text-burgundy-700">
        <KeyRound className="size-5" aria-hidden />
      </span>
      <h1 className="mt-4 font-display text-2xl font-semibold text-ink-900 sm:text-3xl">
        Forgot your password?
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Password resets for CaterPro accounts are handled by our support team.
        Email us from the address you registered with and we&apos;ll help you
        regain access.
      </p>

      <a
        href="mailto:hello@caterpro.com?subject=Password%20reset%20request"
        className={buttonVariants({ size: "lg", className: "mt-6 w-full" })}
      >
        <Mail className="size-4" aria-hidden />
        Email support
      </a>

      <p className="mt-4 text-center text-sm text-muted-foreground">
        Remembered it?{" "}
        <Link
          href="/login"
          className="font-semibold text-burgundy-700 hover:underline"
        >
          Back to sign in
        </Link>
      </p>
    </div>
  );
}
