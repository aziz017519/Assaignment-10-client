"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  Banknote,
  CheckCircle2,
  Clock,
  Eye,
  Receipt,
  RotateCcw,
  Wallet,
  XCircle,
} from "lucide-react";
import { api } from "@/lib/api";
import { endpoints } from "@/lib/endpoints";
import { unwrapOne, unwrapPaginated } from "@/lib/types";
import { formatCurrency, formatDate } from "@/lib/utils";
import { useDebouncedValue } from "@/lib/hooks/use-debounced-value";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { TableSkeleton } from "@/components/ui/skeleton";
import { StatCard } from "@/components/charts/stat-card";
import { ListFooter, ListToolbar, QueryError } from "@/components/admin/list-tools";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const LIMIT = 20;

type TabKey = "all" | "paid" | "pending" | "failed" | "refunded" | "awaiting";

const TABS: { key: TabKey; label: string }[] = [
  { key: "all", label: "All" },
  { key: "paid", label: "Paid" },
  { key: "pending", label: "Pending" },
  { key: "failed", label: "Failed" },
  { key: "refunded", label: "Refunded" },
  { key: "awaiting", label: "Awaiting Payment" },
];

/** Tab key → the API-facing status alias ("Paid" = stored "Succeeded"). */
const STATUS_FOR_TAB: Partial<Record<TabKey, string>> = {
  paid: "Paid",
  pending: "Pending",
  failed: "Failed",
  refunded: "Refunded",
};

interface TransactionRow {
  id: string;
  transactionId?: string;
  bookingId: string;
  amount: number;
  currency?: string;
  status: string;
  method?: string;
  paidAt?: string;
  createdAt: string;
  customerName?: string;
  customer?: { id: string; name: string; email: string };
  manager?: { id: string; name: string; email: string };
}

interface AwaitingRow {
  id: string;
  bookingId: string;
  customerName: string;
  customerEmail: string;
  packageName: string;
  eventType: string;
  eventDate: string;
  guestCount: number;
  amountDue: number;
  paymentStatusLabel: string;
  manager?: { id: string; name: string; email: string };
}

interface TransactionSummary {
  totalRevenue: number;
  totalTransactions: number;
  counts: { Paid: number; Pending: number; Failed: number; Refunded: number };
}

interface TransactionDetail extends TransactionRow {
  booking?: {
    id: string;
    status: string;
    paymentStatus: string;
    eventType: string;
    eventDate: string;
    guestCount: number;
    totalAmount: number;
    packageName: string;
    location: string;
  } | null;
}

/** Transaction detail dialog: payment record + the booking it belongs to. */
function TransactionDetailDialog({
  transactionId,
  onOpenChange,
}: {
  transactionId: string | null;
  onOpenChange: (open: boolean) => void;
}) {
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ["admin", "transaction", transactionId],
    queryFn: () =>
      api
        .get(endpoints.admin.transactionDetail(transactionId!))
        .then((res) => unwrapOne<TransactionDetail>(res)),
    enabled: Boolean(transactionId),
  });

  return (
    <Dialog open={Boolean(transactionId)} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Transaction details</DialogTitle>
          <DialogDescription>
            Payment record and the booking it settles.
          </DialogDescription>
        </DialogHeader>

        {isPending ? (
          <div className="space-y-3" aria-hidden>
            <div className="h-4 w-2/3 rounded bg-cream-200" />
            <div className="h-4 w-1/2 rounded bg-cream-200" />
            <div className="h-24 w-full rounded-lg bg-cream-200" />
          </div>
        ) : isError || !data ? (
          <QueryError
            title="We couldn't load this transaction"
            description="The record didn't come through. Try again in a moment."
            onRetry={() => void refetch()}
          />
        ) : (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-mono text-sm font-semibold text-ink-900">
                {data.transactionId || data.id.slice(-10)}
              </p>
              <StatusBadge status={data.status} />
            </div>

            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-ink-400">Amount</dt>
                <dd className="font-semibold text-ink-900">
                  {formatCurrency(data.amount)}{" "}
                  <span className="font-normal text-muted-foreground">
                    {data.currency?.toUpperCase() || "BDT"}
                  </span>
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-ink-400">Method</dt>
                <dd className="font-semibold text-ink-900 capitalize">{data.method || "card"}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-ink-400">Customer</dt>
                <dd className="font-semibold text-ink-900">
                  {data.customer?.name || data.customerName || "—"}
                  <span className="block text-xs font-normal text-muted-foreground">
                    {data.customer?.email}
                  </span>
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-ink-400">Manager</dt>
                <dd className="font-semibold text-ink-900">
                  {data.manager?.name || "—"}
                  <span className="block text-xs font-normal text-muted-foreground">
                    {data.manager?.email}
                  </span>
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-ink-400">Created</dt>
                <dd className="text-ink-800">{formatDate(data.createdAt)}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-ink-400">Paid at</dt>
                <dd className="text-ink-800">{data.paidAt ? formatDate(data.paidAt) : "—"}</dd>
              </div>
            </dl>

            {data.booking ? (
              <section className="rounded-lg border border-border bg-cream-50 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-ink-400">
                    Booking
                  </h4>
                  <div className="flex gap-2">
                    <StatusBadge status={data.booking.status} />
                    <StatusBadge status={data.booking.paymentStatus} />
                  </div>
                </div>
                <p className="mt-2 text-sm font-semibold text-ink-900">
                  {data.booking.packageName || "Package"}
                </p>
                <p className="text-sm text-muted-foreground">
                  {data.booking.eventType} · {formatDate(data.booking.eventDate)} ·{" "}
                  {data.booking.guestCount} guests
                </p>
                <p className="text-sm text-muted-foreground">{data.booking.location}</p>
                <Button variant="outline" size="sm" className="mt-3" asChild>
                  <Link href={`/dashboard/admin/bookings/${data.booking.id}`}>
                    Open booking
                  </Link>
                </Button>
              </section>
            ) : (
              <p className="text-sm text-muted-foreground">No booking linked to this transaction.</p>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

/**
 * Admin transactions: platform revenue summary, status tabs (incl. the
 * Awaiting Payment queue for pay-after-service bookings), server-side
 * search + pagination and a full transaction detail dialog.
 */
export function AdminTransactions({ initialTab = "all" }: { initialTab?: string }) {
  const [tab, setTab] = useState<TabKey>(
    TABS.some((item) => item.key === initialTab) ? (initialTab as TabKey) : "all",
  );
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [detailId, setDetailId] = useState<string | null>(null);

  const debouncedSearch = useDebouncedValue(search, 400);
  const isAwaiting = tab === "awaiting";
  const status = STATUS_FOR_TAB[tab];

  const { data: summary, isPending: summaryPending } = useQuery({
    queryKey: ["admin", "transactions", "summary"],
    queryFn: () =>
      api.get(endpoints.admin.transactionSummary).then((res) => unwrapOne<TransactionSummary>(res)),
  });

  const listQuery = new URLSearchParams();
  if (status) listQuery.set("status", status);
  if (debouncedSearch.trim()) listQuery.set("search", debouncedSearch.trim());
  listQuery.set("page", String(page));
  listQuery.set("limit", String(LIMIT));

  const list = useQuery({
    queryKey: ["admin", "transactions", tab, debouncedSearch.trim(), page],
    queryFn: () =>
      api
        .get(endpoints.admin.transactions(`?${listQuery.toString()}`))
        .then((res) => unwrapPaginated<TransactionRow>(res, page, LIMIT)),
    enabled: !isAwaiting,
    placeholderData: (previous) => previous,
  });

  const awaiting = useQuery({
    queryKey: ["admin", "awaiting-payment", page],
    queryFn: () =>
      api
        .get(endpoints.admin.awaitingPayment(`?page=${page}&limit=${LIMIT}`))
        .then((res) => unwrapPaginated<AwaitingRow>(res, page, LIMIT)),
    enabled: isAwaiting,
    placeholderData: (previous) => previous,
  });

  // Keep the two row shapes separate — awaiting rows and transaction rows
  // share the table chrome but not their fields.
  const active = isAwaiting ? awaiting : list;
  const awaitingRows = (isAwaiting ? awaiting.data?.items : null) ?? [];
  const transactionRows = (!isAwaiting ? list.data?.items : null) ?? [];
  const hasSearch = Boolean(debouncedSearch.trim());

  const counts = summary?.counts;

  return (
    <div className="space-y-5">
      {/* Platform revenue summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard
          icon={Wallet}
          label="Platform revenue"
          value={summaryPending ? "…" : formatCurrency(summary?.totalRevenue ?? 0)}
          tone="herb"
        />
        <StatCard
          icon={Receipt}
          label="Transactions"
          value={summaryPending ? "…" : (summary?.totalTransactions ?? 0).toLocaleString()}
        />
        <StatCard
          icon={CheckCircle2}
          label="Paid"
          value={summaryPending ? "…" : (counts?.Paid ?? 0).toLocaleString()}
          tone="herb"
        />
        <StatCard
          icon={Clock}
          label="Pending"
          value={summaryPending ? "…" : (counts?.Pending ?? 0).toLocaleString()}
          tone="saffron"
        />
        <StatCard
          icon={XCircle}
          label="Failed"
          value={summaryPending ? "…" : (counts?.Failed ?? 0).toLocaleString()}
          tone="burgundy"
        />
        <StatCard
          icon={RotateCcw}
          label="Refunded"
          value={summaryPending ? "…" : (counts?.Refunded ?? 0).toLocaleString()}
          tone="saffron"
        />
      </div>

      {/* Status tabs */}
      <Tabs
        value={tab}
        onValueChange={(value) => {
          setTab(value as TabKey);
          setPage(1);
        }}
      >
        <TabsList>
          {TABS.map((item) => (
            <TabsTrigger key={item.key} value={item.key}>
              {item.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {/* Search (transactions only — the awaiting queue has no search) */}
      {isAwaiting ? (
        <p className="text-sm text-muted-foreground" aria-live="polite">
          Completed bookings with an unpaid balance — pay after service.
        </p>
      ) : (
        <ListToolbar
          search={search}
          onSearchChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
          searchPlaceholder="Search by transaction ID or customer…"
          searchLabel="Search transactions"
        >
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {list.isPending
              ? "Loading transactions…"
              : `${(list.data?.total ?? 0).toLocaleString()} transaction${(list.data?.total ?? 0) === 1 ? "" : "s"}`}
          </p>
        </ListToolbar>
      )}

      {active.isError ? (
        <QueryError
          title={
            isAwaiting
              ? "We couldn't load the awaiting-payment queue"
              : "We couldn't load the transactions"
          }
          description="The payments service didn't respond. Try again in a moment."
          onRetry={() => void active.refetch()}
        />
      ) : active.isPending ? (
        <TableSkeleton rows={6} cols={6} />
      ) : (isAwaiting ? awaitingRows.length : transactionRows.length) === 0 ? (
        <EmptyState
          icon={Banknote}
          title={
            isAwaiting
              ? "Nothing awaiting payment"
              : hasSearch
                ? "No transactions match"
                : "No transactions yet"
          }
          description={
            isAwaiting
              ? "Every completed booking has been paid — the pay-after-service queue is clear."
              : hasSearch
                ? "Try another transaction ID or customer name."
                : "Verified Stripe payments will appear here."
          }
        />
      ) : isAwaiting ? (
        <div className="rounded-xl border border-border bg-card shadow-soft">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Customer</TableHead>
                <TableHead>Package</TableHead>
                <TableHead>Event</TableHead>
                <TableHead>Manager</TableHead>
                <TableHead className="text-right">Amount due</TableHead>
                <TableHead className="text-right">Details</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {awaitingRows.map((row) => (
                <TableRow key={row.id}>
                  <TableCell>
                    <span className="block font-semibold text-ink-900">
                      {row.customerName || "Customer"}
                    </span>
                    <span className="block text-xs text-muted-foreground">
                      {row.customerEmail}
                    </span>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{row.packageName || "—"}</TableCell>
                  <TableCell>
                    <span className="block text-sm text-ink-800">{row.eventType}</span>
                    <span className="block text-xs text-muted-foreground">
                      {formatDate(row.eventDate)} · {row.guestCount} guests
                    </span>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {row.manager?.name || "—"}
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-right font-semibold text-ink-900">
                    {formatCurrency(row.amountDue)}
                    <span className="mt-1 block">
                      <StatusBadge status={row.paymentStatusLabel} />
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm" asChild>
                      <Link href={`/dashboard/admin/bookings/${row.bookingId}`}>
                        <Eye className="mr-1 size-3.5" aria-hidden /> View
                      </Link>
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      ) : (
        <div className="rounded-xl border border-border bg-card shadow-soft">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Transaction</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Manager</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Details</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {transactionRows.map((row) => (
                <TableRow key={row.id}>
                  <TableCell>
                    <span className="block font-mono text-xs font-semibold text-ink-900">
                      {row.transactionId || row.id.slice(-10)}
                    </span>
                    <span className="block text-xs text-muted-foreground">
                      {formatDate(row.createdAt)} · {row.method || "card"}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className="block font-semibold text-ink-900">
                      {row.customer?.name || row.customerName || "Customer"}
                    </span>
                    <span className="block text-xs text-muted-foreground">
                      {row.customer?.email}
                    </span>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {row.manager?.name || "—"}
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-right font-semibold text-ink-900">
                    {formatCurrency(row.amount)}
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={row.status} />
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setDetailId(row.id)}
                      aria-label={`View transaction ${row.transactionId || row.id}`}
                    >
                      <Eye className="mr-1 size-3.5" aria-hidden /> View
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {active.data ? (
        <ListFooter
          page={active.data.page}
          totalPages={active.data.totalPages}
          total={active.data.total}
          limit={LIMIT}
          disabled={active.isFetching}
          onPageChange={setPage}
          noun={isAwaiting ? "bookings" : "transactions"}
        />
      ) : null}

      <TransactionDetailDialog
        transactionId={detailId}
        onOpenChange={(open) => !open && setDetailId(null)}
      />
    </div>
  );
}
