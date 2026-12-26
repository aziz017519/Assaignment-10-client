"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, CalendarCheck, Eye } from "lucide-react";
import { api } from "@/lib/api";
import { endpoints } from "@/lib/endpoints";
import { unwrapPaginated, type Booking } from "@/lib/types";
import { formatCurrency, formatDate } from "@/lib/utils";
import {
  PACKAGE_NAME_UNAVAILABLE,
  bookingGuests,
  bookingId,
  bookingPackageName,
} from "@/lib/booking";
import { StatusBadge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { CardSkeletonGrid } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BookingStatusActions } from "@/components/bookings/booking-status-actions";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type FilterKey = "requests" | "upcoming" | "completed" | "all";

const FILTERS: { key: FilterKey; label: string }[] = [
  { key: "requests", label: "Requests" },
  { key: "upcoming", label: "Upcoming" },
  { key: "completed", label: "Completed" },
  { key: "all", label: "All" },
];

const UPCOMING = ["Confirmed", "Preparation", "In Progress"];

function matches(booking: Booking, filter: FilterKey) {
  switch (filter) {
    case "requests":
      return booking.status === "Pending";
    case "upcoming":
      return UPCOMING.includes(booking.status);
    case "completed":
      return booking.status === "Completed";
    default:
      return true;
  }
}

export default function ManagerBookingsPage() {
  const [filter, setFilter] = useState<FilterKey>("requests");

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["bookings", "manager"],
    queryFn: () =>
      api
        .get(endpoints.bookings.manager("?limit=100"))
        .then((res) => unwrapPaginated<Booking>(res, 1, 100).items),
  });

  const bookings = useMemo(
    () => (data ?? []).filter((booking) => matches(booking, filter)),
    [data, filter],
  );

  const pendingCount = (data ?? []).filter((b) => b.status === "Pending").length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {isLoading
            ? "Loading bookings…"
            : isError
              ? "Couldn't load bookings"
              : pendingCount > 0
                ? `${pendingCount} request${pendingCount === 1 ? "" : "s"} waiting for you`
                : `${bookings.length} shown`}
        </p>
      </div>

      <Tabs value={filter} onValueChange={(value) => setFilter(value as FilterKey)}>
        <TabsList>
          {FILTERS.map((item) => (
            <TabsTrigger key={item.key} value={item.key}>
              {item.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {isLoading ? (
        <CardSkeletonGrid count={3} />
      ) : isError ? (
        <EmptyState
          icon={AlertTriangle}
          title="Couldn't load bookings"
          description="Something went wrong while fetching bookings. Check your connection and try again."
          actionLabel="Try again"
          onAction={() => void refetch()}
        />
      ) : bookings.length === 0 ? (
        <EmptyState
          icon={CalendarCheck}
          title={filter === "requests" ? "No pending requests" : "Nothing here"}
          description={
            filter === "requests"
              ? "New booking requests from customers will land here in real time."
              : "Try another filter to see more bookings."
          }
        />
      ) : (
        <div className="rounded-xl border border-border bg-card shadow-soft">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Customer</TableHead>
                <TableHead>Event</TableHead>
                <TableHead className="text-right">Guests</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {bookings.map((booking) => {
                const id = bookingId(booking);
                const customer =
                  booking.customerName ||
                  (typeof booking.customer === "object"
                    ? booking.customer?.name
                    : undefined) ||
                  "Customer";
                const packageName =
                  bookingPackageName(booking) || PACKAGE_NAME_UNAVAILABLE;
                const guests = bookingGuests(booking);

                return (
                  <TableRow key={id}>
                    <TableCell>
                      <span className="block font-semibold text-ink-900">
                        {customer}
                      </span>
                      <span className="block text-xs text-muted-foreground">
                        {packageName}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className="block text-sm text-ink-800">
                        {booking.eventType}
                      </span>
                      <span className="block text-xs text-muted-foreground">
                        Event date {formatDate(booking.eventDate)}
                      </span>
                      <span className="block text-xs text-muted-foreground">
                        Booked on {formatDate(booking.createdAt)}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      {guests ?? (
                        <span className="text-muted-foreground" title="Not recorded for this booking">
                          —
                        </span>
                      )}
                    </TableCell>
                    <TableCell className="text-right font-semibold text-ink-900">
                      {formatCurrency(booking.totalAmount)}
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-1.5">
                        <StatusBadge status={booking.status} />
                        <StatusBadge status={booking.paymentStatus} />
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col items-end gap-2">
                        <Link
                          href={`/dashboard/manager/bookings/${id}`}
                          aria-label="View booking"
                          className="rounded-md p-2 text-ink-500 transition-colors hover:bg-cream-100 hover:text-ink-900"
                        >
                          <Eye className="size-4" />
                        </Link>
                        <BookingStatusActions booking={booking} />
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
