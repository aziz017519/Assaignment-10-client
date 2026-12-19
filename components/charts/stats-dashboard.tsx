"use client";

import { useQuery } from "@tanstack/react-query";
import type { LucideIcon } from "lucide-react";
import { api } from "@/lib/api";
import { endpoints } from "@/lib/endpoints";
import { formatCurrency } from "@/lib/utils";
import { pickNumber, toNamedValues, toRevenueSeries, toStatusSlices } from "@/lib/charts";
import { RevenueChart } from "@/components/charts/revenue-chart";
import { StatusDonut } from "@/components/charts/status-donut";
import { PopularPackagesChart } from "@/components/charts/popular-packages-chart";
import { StatSkeleton } from "@/components/ui/skeleton";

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

function StatCard({
  icon: Icon,
  label,
  value,
  tone,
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
        className={`inline-flex size-9 items-center justify-center rounded-full ${tones[tone ?? "burgundy"]}`}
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

/**
 * Shared analytics body: headline stat cards + revenue/status/popular charts.
 * `scope` is forwarded to the stats endpoints as ?scope=admin|manager.
 */
export function StatsDashboard({
  scope,
  cards,
  revenueScope,
  statusScope,
}: {
  scope: "admin" | "manager";
  cards: StatCardSpec[];
  /** Wording used inside the chart headers. */
  revenueScope: string;
  statusScope: string;
}) {
  const query = { retry: 1 as const };

  const stats = useQuery({
    queryKey: ["stats", scope],
    queryFn: () => api.get(endpoints.stats.admin(`?scope=${scope}`)),
    ...query,
  });

  const revenue = useQuery({
    queryKey: ["stats", "revenue", scope],
    queryFn: () => api.get(endpoints.stats.monthlyRevenue(`?scope=${scope}`)),
    ...query,
  });

  const status = useQuery({
    queryKey: ["stats", "status", scope],
    queryFn: () => api.get(endpoints.stats.statusDistribution(`?scope=${scope}`)),
    ...query,
  });

  const popular = useQuery({
    queryKey: ["stats", "popular", scope],
    queryFn: () => api.get(endpoints.stats.popularPackages(`?scope=${scope}`)),
    ...query,
  });

  const summary = stats.data;

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.isPending ? (
          cards.map((card) => <StatSkeleton key={card.label} />)
        ) : (
          cards.map((card) => (
            <StatCard
              key={card.label}
              icon={card.icon}
              label={card.label}
              tone={card.tone}
              value={
                card.format === "currency"
                  ? formatCurrency(pickNumber(summary, card.keys))
                  : pickNumber(summary, card.keys).toLocaleString()
              }
            />
          ))
        )}
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <RevenueChart
          points={toRevenueSeries(revenue.data)}
          isLoading={revenue.isPending}
          scope={revenueScope}
        />
        <StatusDonut
          slices={toStatusSlices(status.data)}
          isLoading={status.isPending}
          scope={statusScope}
        />
      </div>

      <PopularPackagesChart
        items={toNamedValues(popular.data)}
        isLoading={popular.isPending}
        metric="bookings"
      />
    </div>
  );
}
