"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { endpoints } from "@/lib/endpoints";
import { formatCurrency } from "@/lib/utils";
import { pickNumber, toNamedValues, toStatusSlices } from "@/lib/charts";
import { RevenueChart } from "@/components/charts/revenue-chart";
import { StatusDonut } from "@/components/charts/status-donut";
import { PopularPackagesChart } from "@/components/charts/popular-packages-chart";
import { StatCard, type StatCardSpec } from "@/components/charts/stat-card";
import { StatSkeleton } from "@/components/ui/skeleton";
import { QueryError } from "@/components/admin/list-tools";

export type { StatTone, StatCardSpec } from "@/components/charts/stat-card";

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

interface MonthlyRow {
  year?: number;
  month?: number;
  total?: number;
  count?: number;
}

interface AnalyticsPayload {
  /** Manager/customer payloads nest headline numbers under `totals`. */
  totals?: Record<string, unknown>;
  monthlyRevenue?: MonthlyRow[];
  bookingStatusDistribution?: { status?: string; count?: number }[];
  popularPackages?: { name?: string; bookings?: number }[];
}

/**
 * Shared analytics body: headline stat cards + revenue/status/popular charts.
 *
 * One call to the role-aware `GET /api/analytics` powers every chart. The
 * legacy `/stats/*` routes do not exist on the server — this component used
 * to hit four 404s.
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
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ["analytics", scope],
    queryFn: () => api.get<AnalyticsPayload>(endpoints.analytics),
    retry: 1,
  });

  const summary = data?.totals ?? data ?? {};
  const revenuePoints = (data?.monthlyRevenue ?? []).map((row) => ({
    label:
      row.month && row.month >= 1 && row.month <= 12
        ? MONTHS[row.month - 1]
        : String(row.month ?? ""),
    value: Number(row.total ?? 0),
  }));

  if (isError) {
    return (
      <QueryError
        title="We couldn't load your analytics"
        description="The stats service didn't respond. Try again in a moment."
        onRetry={() => void refetch()}
      />
    );
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {isPending ? (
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
          points={revenuePoints}
          isLoading={isPending}
          scope={revenueScope}
        />
        <StatusDonut
          slices={toStatusSlices(data?.bookingStatusDistribution ?? [])}
          isLoading={isPending}
          scope={statusScope}
        />
      </div>

      <PopularPackagesChart
        items={toNamedValues(data?.popularPackages ?? [])}
        isLoading={isPending}
        metric="bookings"
      />
    </div>
  );
}
