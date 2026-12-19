"use client";

import { useState } from "react";
import { Loader2, Send } from "lucide-react";
import toast from "react-hot-toast";

/** Newsletter signup — UI only (no backend required). */
export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [pending, setPending] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast.error("Please enter a valid email address.");
      return;
    }
    setPending(true);
    // Simulated request — the subscription endpoint ships later.
    await new Promise((r) => setTimeout(r, 600));
    setPending(false);
    setEmail("");
    toast.success("You're on the list! Fresh menus, monthly.");
  };

  return (
    <form onSubmit={submit} className="space-y-2.5">
      <label htmlFor="newsletter-email" className="text-xs font-semibold uppercase tracking-wider text-cream-200/80">
        Get monthly menu inspiration
      </label>
      <div className="flex gap-2">
        <input
          id="newsletter-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="h-11 min-w-0 flex-1 rounded-lg border border-cream-100/25 bg-cream-50/10 px-3.5 text-sm text-cream-50 placeholder:text-cream-200/50 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/40"
        />
        <button
          type="submit"
          disabled={pending}
          aria-label="Subscribe"
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-accent text-ink-950 transition-colors hover:bg-saffron-300 disabled:opacity-60"
        >
          {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        </button>
      </div>
      <p className="text-xs text-cream-200/60">No spam. Unsubscribe anytime.</p>
    </form>
  );
}
