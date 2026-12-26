"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { CalendarCheck, Eye, Flag, ShieldCheck } from "lucide-react";
import { api } from "@/lib/api";
import { endpoints } from "@/lib/endpoints";
import { unwrapPaginated, type Manager } from "@/lib/types";
import { formatCurrency, formatDate } from "@/lib/utils";
import { useDebouncedValue } from "@/lib/hooks/use-debounced-value";
import { Badge, StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/ui/empty-state";
import { TableSkeleton } from "@/components/ui/skeleton";
import {
  FlagBookingDialog,
  ResolveFlagDialog,
  type BookingTarget,
} from "@/components/admin/booking-modals";
import {
  FilterSelect,
  ListFooter,
  ListToolbar,
  QueryError,
} from "@/components/admin/list-tools";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const LIMIT = 20;

/** Row shape returned by GET /api/admin/bookings. */
interface AdminBookingRow {
  id: string;
  customerName?: string;
  customerEmail?: string;
  packageSnapshot?: { name?: string };
  packageName?: string;
  eventType: string;
  eventDate: string;
  location?: string;
  guestCount?: number;
  totalAmount: number;
  status: string;
  paymentStatus: string;
  paymentStatusLabel?: string;
  flagged?: boolean;
  createdAt: string;
}

const STATUS_OPTIONS = [
  { value: "", label: "All statuses" },
  { value: "Pending", label: "Pending" },
  { value: "Confirmed", label: "Confirmed" },
  { value: "Preparation", label: "Preparation" },
  { value: "In Progress", label: "In Progress" },
  { value: "Completed", label: "Completed" },
  { value: "Cancelled", label: "Cancelled" },
  { value: "Rejected", label: "Rejected" },
];

const PAYMENT_OPTIONS = [
  { value: "", label: "All payments" },
  { value: "Unpaid", label: "Unpaid" },
  { value: "Paid", label: "Paid" },
];

/**
 * Admin bookings: server-side search by customer name/email, manager,
 * event-date range, payment and booking status filters, pagination, plus
 * flag/resolve triage. There is deliberately no way to mark a booking Paid.
 */
export function AdminBookings() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");
  const [managerId, setManagerId] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [flagged, setFlagged] = useState("");
  const [page, setPage] = useState(1);

  const [flagTarget, setFlagTarget] = useState<BookingTarget | null>(null);
  const [resolveTarget, setResolveTarget] = useState<BookingTarget | null>(null);

  const debouncedSearch = useDebouncedValue(search, 400);

  const query = new URLSearchParams();
  if (debouncedSearch.trim()) query.set("search", debouncedSearch.trim());
  if (status) query.set("status", status);
  if (paymentStatus) query.set("paymentStatus", paymentStatus);
  if (managerId) query.set("managerId", managerId);
  if (dateFrom) query.set("eventDateFrom", dateFrom);
  if (dateTo) query.set("eventDateTo", dateTo);
  if (flagged) query.set("flagged", flagged);
  query.set("page", String(page));
  query.set("limit", String(LIMIT));

  const { data, isPending, isFetching, isError, refetch } = useQuery({
    queryKey: [
      "bookings",
      "admin",
      debouncedSearch.trim(),
      status,
      paymentStatus,
      managerId,
      dateFrom,
      dateTo,
      flagged,
      page,
    ],
    queryFn: () =>
      api
        .get(endpoints.admin.bookings(`?${query.toString()}`))
        .then((res) => unwrapPaginated<AdminBookingRow>(res, page, LIMIT)),
    placeholderData: (previous) => previous,
  });

  const { data: managers } = useQuery({
    queryKey: ["managers", "filter"],
    queryFn: () =>
      api
        .get(endpoints.admin.managers("?limit=100"))
        .then((res) => unwrapPaginated<Manager>(res, 1, 100).items),
    staleTime: 5 * 60 * 1000,
  });

  const bookings = data?.items ?? [];
  const hasFilters = Boolean(
    debouncedSearch.trim() ||
      status ||
      paymentStatus ||
      managerId ||
      dateFrom ||
      dateTo ||
      flagged,
  );

  const targetFor = (booking: AdminBookingRow): BookingTarget => ({
    id: booking.id,
    label: booking.customerName || booking.packageSnapshot?.name || "this customer",
  });

  return (
    <div className="space-y-5">
      <ListToolbar
        search={search}
        onSearchChange={(value) => {
          setSearch(value);
          setPage(1);
        }}
        searchPlaceholder="Search by customer name or email…"
        searchLabel="Search bookings"
      >
        <FilterSelect
          label="Filter by booking status"
          value={status}
          onChange={(value) => {
            setStatus(value);
            setPage(1);
          }}
          options={STATUS_OPTIONS}
        />
        <FilterSelect
          label="Filter by payment status"
          value={paymentStatus}
          onChange={(value) => {
            setPaymentStatus(value);
            setPage(1);
          }}
          options={PAYMENT_OPTIONS}
        />
        <FilterSelect
          label="Filter by manager"
          value={managerId}
          onChange={(value) => {
            setManagerId(value);
            setPage(1);
          }}
          options={[
            { value: "", label: "All managers" },
            ...(managers ?? []).map((manager) => ({
              value: manager.id,
              label: manager.name,
            })),
          ]}
        />
        <FilterSelect
          label="Filter by flag state"
          value={flagged}
          onChange={(value) => {
            setFlagged(value);
            setPage(1);
          }}
          options={[
            { value: "", label: "All bookings" },
            { value: "true", label: "Flagged only" },
            { value: "false", label: "Unflagged only" },
          ]}
        />
        <label className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <span className="whitespace-nowrap">Event from</span>
          <Input
            type="date"
            aria-label="Event date from"
            value={dateFrom}
            onChange={(event) => {
              setDateFrom(event.target.value);
              setPage(1);
            }}
            className="h-10 w-auto"
          />
        </label>
        <label className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <span className="whitespace-nowrap">to</span>
          <Input
            type="date"
            aria-label="Event date to"
            value={dateTo}
            onChange={(event) => {
              setDateTo(event.target.value);
              setPage(1);
            }}
            className="h-10 w-auto"
          />
        </label>
      </ListToolbar>

      {isError ? (
        <QueryError
          title="We couldn't load the bookings"
          description="The bookings service didn't respond. Try again in a moment."
          onRetry={() => void refetch()}
        />
      ) : isPending ? (
        <TableSkeleton rows={6} cols={6} />
      ) : bookings.length === 0 ? (
        <EmptyState
          icon={CalendarCheck}
          title={hasFilters ? "No bookings match" : "No bookings yet"}
          description={
            hasFilters
              ? "Try a different customer, status, payment state or date range."
              : "Bookings from every caterer on the platform will appear here."
          }
        />
      ) : (
        <div className="rounded-xl border border-border bg-card shadow-soft">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Customer</TableHead>
                <TableHead>Package</TableHead>
                <TableHead>Event</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {bookings.map((booking) => (
                <TableRow key={booking.id}>
                  <TableCell>
                    <span className="block font-semibold text-ink-900">
                      {booking.customerName || "Customer"}
                    </span>
                    <span className="block text-xs text-muted-foreground">
                      {booking.customerEmail}
                    </span>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {booking.packageSnapshot?.name ||
                      booking.packageName ||
                      "Package name unavailable"}
                  </TableCell>
                  <TableCell>
                    <span className="block text-sm text-ink-800">
                      {booking.eventType}
                    </span>
                    <span className="block text-xs text-muted-foreground">
                      Booked on {formatDate(booking.createdAt)}
                    </span>
                    <span className="block text-xs text-muted-foreground">
                      Event date {formatDate(booking.eventDate)}
                      {typeof booking.guestCount === "number"
                        ? ` · ${booking.guestCount} guests`
                        : ""}
                    </span>
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-right font-semibold text-ink-900">
                    {formatCurrency(booking.totalAmount)}
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col items-start gap-1.5">
                      <StatusBadge status={booking.status} />
                      <StatusBadge status={booking.paymentStatusLabel ?? booking.paymentStatus} />
                      {booking.flagged ? (
                        <Badge variant="destructive">
                          <Flag className="size-3" aria-hidden /> Flagged
                        </Badge>
                      ) : null}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-end gap-1.5">
                      <Button variant="ghost" size="sm" asChild>
                        <Link href={`/dashboard/admin/bookings/${booking.id}`}>
                          <Eye className="mr-1 size-3.5" aria-hidden /> View
                        </Link>
                      </Button>
                      {booking.flagged ? (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setResolveTarget(targetFor(booking))}
                        >
                          <ShieldCheck className="mr-1 size-3.5" aria-hidden /> Resolve
                        </Button>
                      ) : (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setFlagTarget(targetFor(booking))}
                        >
                          <Flag className="mr-1 size-3.5" aria-hidden /> Flag
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {data ? (
        <ListFooter
          page={data.page}
          totalPages={data.totalPages}
          total={data.total}
          limit={LIMIT}
          disabled={isFetching}
          onPageChange={setPage}
          noun="bookings"
        />
      ) : null}

      <FlagBookingDialog target={flagTarget} onOpenChange={(open) => !open && setFlagTarget(null)} />
      <ResolveFlagDialog
        target={resolveTarget}
        onOpenChange={(open) => !open && setResolveTarget(null)}
      />
    </div>
  );
}
