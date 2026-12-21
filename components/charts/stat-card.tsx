"use client";

import type { LucideIcon } from "lucide-react";

export type StatTone = "burgundy" | "herb" | "saffron";

export interface StatCardSpec {
  icon: LucideIcon;
  label: string;
  /** Candidate keys on the summary payload, first hit wins. */
  keys: string[];
  tone?: StatTone;
  /** "currency" formats with ৳, otherwise toLocaleString(). */
  format?: "currency";
}

/**
 * Small KPI card used across dashboards: icon chip, uppercase label and a
 * big display-font value. Extracted so every dashboard renders identical
 * stat cards.
 */
export function StatCard({
  icon: Icon,
  label,
  value,
  tone = "burgundy",
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  tone?: StatTone;
}) {
  const tones: Record<StatTone, string> = {
    burgundy: "bg-burgundy-50 text-burgundy-700",
    herb: "bg-herb-50 text-herb-600",
    saffron: "bg-saffron-50 text-saffron-700",
  };
  return (
    <div className="rounded-xl border border-border bg-card p-5 shadow-soft">
      <span
        className={`inline-flex size-9 items-center justify-center rounded-full ${tones[tone]}`}
      >
        <Icon className="size-4.5" aria-hidden />
      </span>
      <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-ink-400">
        {label}
      </p>
      <p className="font-display text-2xl font-semibold text-ink-900">{value}</p>
    </div>
  );
}
