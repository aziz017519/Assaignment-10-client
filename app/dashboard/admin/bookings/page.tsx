"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { CalendarCheck, Eye } from "lucide-react";
import { api } from "@/lib/api";
import { endpoints } from "@/lib/endpoints";
import { unwrapPaginated, type Booking } from "@/lib/types";
import { formatCurrency, formatDate } from "@/lib/utils";
import { StatusBadge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { CardSkeletonGrid } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type FilterKey = "all" | "pending" | "active" | "completed" | "cancelled";

const FILTERS: { key: FilterKey; label: string }[] = [
  { key: "all", label: "All" },
  { key: "pending", label: "Pending" },
  { key: "active", label: "Active" },
  { key: "completed", label: "Completed" },
  { key: "cancelled", label: "Cancelled" },
];

const ACTIVE = ["Confirmed", "Preparation", "In Progress"];

function matches(booking: Booking, filter: FilterKey) {
  switch (filter) {
    case "pending":
      return booking.status === "Pending";
    case "active":
      return ACTIVE.includes(booking.status);
    case "completed":
      return booking.status === "Completed";
    case "cancelled":
      return booking.status === "Cancelled" || booking.status === "Rejected";
    default:
      return true;
  }
}

export default function AdminBookingsPage() {
  const [filter, setFilter] = useState<FilterKey>("all");

  const { data, isLoading } = useQuery({
    queryKey: ["bookings", "admin"],
    queryFn: () =>
      api
        .get(endpoints.bookings.list("?limit=100"))
        .then((res) => unwrapPaginated<Booking>(res, 1, 100).items),
  });

  const bookings = useMemo(
    () => (data ?? []).filter((booking) => matches(booking, filter)),
    [data, filter],
  );

  return (
    <div className="space-y-5">
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {isLoading
          ? "Loading all bookings…"
          : `${bookings.length} booking${bookings.length === 1 ? "" : "s"} shown`}
      </p>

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
      ) : bookings.length === 0 ? (
        <EmptyState
          icon={CalendarCheck}
          title="No bookings in this view"
          description="Bookings from every caterer on the platform show up here."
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
                <TableHead className="text-right">Details</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {bookings.map((booking) => {
                const id = booking.id ?? booking._id ?? "";
                const customer =
                  booking.customerName ??
                  (typeof booking.customer === "object"
                    ? booking.customer?.name
                    : undefined) ??
                  "Customer";
                const packageName =
                  booking.packageName ??
                  (typeof booking.package === "object"
                    ? booking.package?.name
                    : undefined) ??
                  "Package";

                return (
                  <TableRow key={id}>
                    <TableCell className="font-medium text-ink-900">
                      {customer}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {packageName}
                    </TableCell>
                    <TableCell>
                      <span className="block text-sm text-ink-800">
                        {booking.eventType}
                      </span>
                      <span className="block text-xs text-muted-foreground">
                        {formatDate(booking.eventDate)} · {booking.guests} guests
                      </span>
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
                    <TableCell className="text-right">
                      <Link
                        href={`/dashboard/admin/bookings/${id}`}
                        aria-label="View booking"
                        className="inline-block rounded-md p-2 text-ink-500 transition-colors hover:bg-cream-100 hover:text-ink-900"
                      >
                        <Eye className="size-4" />
                      </Link>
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
