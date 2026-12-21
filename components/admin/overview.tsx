"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  Briefcase,
  CalendarCheck,
  Check,
  Package,
  Users,
  Wallet,
} from "lucide-react";
import { api } from "@/lib/api";
import { endpoints } from "@/lib/endpoints";
import { unwrapOne } from "@/lib/types";
import { formatCurrency, formatDate } from "@/lib/utils";
import { toNamedValues, toStatusSlices } from "@/lib/charts";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { StatCard, type StatTone } from "@/components/charts/stat-card";
import { StatSkeleton, TableSkeleton } from "@/components/ui/skeleton";
import { RevenueChart } from "@/components/charts/revenue-chart";
import { StatusDonut } from "@/components/charts/status-donut";
import { PopularPackagesChart } from "@/components/charts/popular-packages-chart";
import { ManagersChart } from "@/components/charts/managers-chart";
import { QueryError } from "@/components/admin/list-tools";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

/** GET /api/admin/stats — headline platform totals. */
interface AdminStats {
  customers: number;
  managers: number;
  packages: number;
  bookings: number;
  completedEvents: number;
  totalRevenue: number;
  successfulTransactions: number;
}

interface MonthlyRow {
  year: number;
  month: number;
  total: number;
  count: number;
}

interface AwaitingRow {
  id: string;
  customerName: string;
  customerEmail: string;
  packageName: string;
  eventDate: string;
  guestCount: number;
  amountDue: number;
  status: string;
  paymentStatusLabel: string;
}

/** GET /api/admin/analytics — charts + completed bookings awaiting payment. */
interface AdminAnalytics {
  monthlyRevenue: MonthlyRow[];
  bookingStatusDistribution: { status: string; count: number }[];
  mostPopularPackages: {
    packageId: string;
    name: string;
    bookings: number;
    totalGuests: number;
  }[];
  bookingsPerManager: {
    managerId: string;
    name: string;
    email: string;
    status: string;
    bookings: number;
    completed: number;
  }[];
  completedAwaitingPayment: { count: number; data: AwaitingRow[] };
}

const STAT_CARDS: {
  icon: typeof Users;
  label: string;
  key: keyof AdminStats;
  tone: StatTone;
  currency?: boolean;
}[] = [
  { icon: Users, label: "Total customers", key: "customers", tone: "herb" },
  { icon: Briefcase, label: "Total managers", key: "managers", tone: "saffron" },
  { icon: Package, label: "Total packages", key: "packages", tone: "burgundy" },
  { icon: CalendarCheck, label: "Total bookings", key: "bookings", tone: "herb" },
  { icon: Check, label: "Completed events", key: "completedEvents", tone: "saffron" },
  {
    icon: Wallet,
    label: "Total revenue received (BDT)",
    key: "totalRevenue",
    tone: "burgundy",
    currency: true,
  },
];

/** Admin platform overview: totals, charts and bookings awaiting payment. */
export function AdminOverview() {
  const stats = useQuery({
    queryKey: ["admin", "stats"],
    queryFn: () =>
      api
        .get(endpoints.admin.stats)
        .then((res) => unwrapOne<AdminStats>(res) ?? ({} as AdminStats)),
    retry: 1,
  });

  const analytics = useQuery({
    queryKey: ["admin", "analytics"],
    queryFn: () =>
      api
        .get(endpoints.admin.analytics)
        .then((res) => unwrapOne<AdminAnalytics>(res) ?? ({} as AdminAnalytics)),
    retry: 1,
  });

  const data = analytics.data;
  const revenuePoints = (data?.monthlyRevenue ?? []).map((row) => ({
    label:
      row.month >= 1 && row.month <= 12
        ? [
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
          ][row.month - 1]
        : String(row.month),
    value: Number(row.total ?? 0),
  }));
  const managerItems = (data?.bookingsPerManager ?? []).map((row) => ({
    name: row.name || "Unknown manager",
    value: row.bookings,
  }));
  const awaiting = data?.completedAwaitingPayment;
  const awaitingRows = awaiting?.data ?? [];

  return (
    <div className="space-y-5">
      {/* Headline totals — numbers straight from /api/admin/stats */}
      {stats.isError ? (
        <QueryError
          title="We couldn't load the platform totals"
          description="The stats service didn't respond. Try again in a moment."
          onRetry={() => void stats.refetch()}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {stats.isPending
            ? STAT_CARDS.map((card) => <StatSkeleton key={card.key} />)
            : STAT_CARDS.map((card) => (
                <StatCard
                  key={card.key}
                  icon={card.icon}
                  label={card.label}
                  tone={card.tone}
                  value={
                    card.currency
                      ? formatCurrency(stats.data?.[card.key] ?? 0)
                      : Number(stats.data?.[card.key] ?? 0).toLocaleString()
                  }
                />
              ))}
        </div>
      )}

      {/* Charts — straight from /api/admin/analytics (no client-side totals) */}
      {analytics.isError ? (
        <QueryError
          title="We couldn't load the analytics"
          description="The analytics service didn't respond. Try again in a moment."
          onRetry={() => void analytics.refetch()}
        />
      ) : (
        <>
          <div className="grid gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
            <RevenueChart
              points={revenuePoints}
              isLoading={analytics.isPending}
              scope="platform"
            />
            <StatusDonut
              slices={toStatusSlices(data?.bookingStatusDistribution ?? [])}
              isLoading={analytics.isPending}
              scope="platform"
            />
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            <PopularPackagesChart
              items={toNamedValues(data?.mostPopularPackages ?? [])}
              isLoading={analytics.isPending}
              metric="bookings"
            />
            <ManagersChart
              items={managerItems}
              isLoading={analytics.isPending}
            />
          </div>

          {/* Completed bookings awaiting payment → Transactions */}
          <section className="overflow-hidden rounded-xl border border-border bg-card shadow-soft">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-5">
              <div>
                <h2 className="font-display text-base font-semibold text-ink-900">
                  Completed bookings awaiting payment
                </h2>
                <p className="text-xs text-muted-foreground">
                  {analytics.isPending
                    ? "Loading…"
                    : `${(awaiting?.count ?? 0).toLocaleString()} completed booking(s) with an unpaid balance.`}
                </p>
              </div>
              <Button variant="outline" size="sm" asChild>
                <Link href="/dashboard/admin/transactions?tab=awaiting">
                  View in Transactions
                  <ArrowRight className="ml-1.5 size-3.5" aria-hidden />
                </Link>
              </Button>
            </div>

            {analytics.isPending ? (
              <div className="p-4">
                <TableSkeleton rows={4} cols={6} />
              </div>
            ) : awaitingRows.length === 0 ? (
              <EmptyState
                icon={Wallet}
                title="Nothing awaiting payment"
                description="Every completed booking has been paid in full."
                className="border-0 bg-transparent py-10"
              />
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Customer</TableHead>
                    <TableHead>Package</TableHead>
                    <TableHead>Event date</TableHead>
                    <TableHead className="text-right">Guests</TableHead>
                    <TableHead className="text-right">Amount due</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {awaitingRows.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell>
                        <span className="block font-semibold text-ink-900">
                          {row.customerName || "—"}
                        </span>
                        <span className="block text-xs text-muted-foreground">
                          {row.customerEmail}
                        </span>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {row.packageName || "—"}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {formatDate(row.eventDate)}
                      </TableCell>
                      <TableCell className="text-right">
                        {row.guestCount}
                      </TableCell>
                      <TableCell className="text-right font-semibold text-ink-900">
                        {formatCurrency(row.amountDue)}
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={row.paymentStatusLabel} />
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="sm" asChild>
                          <Link href={`/dashboard/admin/bookings/${row.id}`}>
                            View
                          </Link>
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
            {!analytics.isPending && (awaiting?.count ?? 0) > awaitingRows.length ? (
              <p className="border-t border-border px-5 py-3 text-xs text-muted-foreground">
                Showing the {awaitingRows.length} most recent of{" "}
                {(awaiting?.count ?? 0).toLocaleString()} — the full list lives in
                Transactions.
              </p>
            ) : null}
          </section>
        </>
      )}
    </div>
  );
}
