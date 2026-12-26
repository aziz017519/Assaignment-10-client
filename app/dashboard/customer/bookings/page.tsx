"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, CalendarCheck, Plus } from "lucide-react";
import { api } from "@/lib/api";
import { endpoints } from "@/lib/endpoints";
import { unwrapPaginated, type Booking } from "@/lib/types";
import { BookingCard } from "@/components/bookings/booking-card";
import { EmptyState } from "@/components/ui/empty-state";
import { CardSkeletonGrid } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { buttonVariants } from "@/components/ui/button";

type FilterKey = "all" | "active" | "completed" | "cancelled";

const FILTERS: { key: FilterKey; label: string }[] = [
  { key: "all", label: "All" },
  { key: "active", label: "Active" },
  { key: "completed", label: "Completed" },
  { key: "cancelled", label: "Cancelled" },
];

const ACTIVE_STATUSES = ["Pending", "Confirmed", "Preparation", "In Progress"];

function matchesFilter(booking: Booking, filter: FilterKey) {
  switch (filter) {
    case "active":
      return ACTIVE_STATUSES.includes(booking.status);
    case "completed":
      return booking.status === "Completed";
    case "cancelled":
      return booking.status === "Cancelled" || booking.status === "Rejected";
    default:
      return true;
  }
}

export default function CustomerBookingsPage() {
  const [filter, setFilter] = useState<FilterKey>("all");

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["bookings", "mine"],
    queryFn: () =>
      api
        .get(endpoints.bookings.mine("?limit=100"))
        .then((res) => unwrapPaginated<Booking>(res, 1, 100).items),
  });

  const bookings = useMemo(
    () => (data ?? []).filter((booking) => matchesFilter(booking, filter)),
    [data, filter],
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {isLoading
            ? "Loading your bookings…"
            : isError
              ? "Couldn't load your bookings"
              : `${bookings.length} ${bookings.length === 1 ? "booking" : "bookings"}`}
        </p>
        <Link href="/packages" className={buttonVariants({ size: "sm" })}>
          <Plus className="mr-1.5 size-3.5" /> New booking
        </Link>
      </div>

      <Tabs
        value={filter}
        onValueChange={(value) => setFilter(value as FilterKey)}
      >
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
          title="Couldn't load your bookings"
          description="Something went wrong while fetching your bookings. Check your connection and try again."
          actionLabel="Try again"
          onAction={() => void refetch()}
        />
      ) : bookings.length === 0 ? (
        <EmptyState
          icon={CalendarCheck}
          title={
            filter === "all"
              ? "No bookings yet"
              : `No ${filter} bookings`
          }
          description={
            filter === "all"
              ? "When you book a catering package it will show up here with live status updates."
              : "Nothing in this bucket right now — try another filter."
          }
          actionLabel={filter === "all" ? "Browse packages" : undefined}
          actionHref={filter === "all" ? "/packages" : undefined}
        />
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {bookings.map((booking) => (
            <BookingCard key={booking.id ?? booking._id} booking={booking} />
          ))}
        </div>
      )}
    </div>
  );
}
