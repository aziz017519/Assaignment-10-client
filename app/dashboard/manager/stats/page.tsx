"use client";

import { Wallet, CalendarCheck, Package, Star } from "lucide-react";
import { StatsDashboard } from "@/components/charts/stats-dashboard";

export default function ManagerStatsPage() {
  return (
    <StatsDashboard
      scope="manager"
      revenueScope="your business"
      statusScope="your bookings"
      cards={[
        {
          icon: Wallet,
          label: "Revenue",
          keys: ["totalRevenue", "revenue", "grossRevenue", "income"],
          tone: "burgundy",
          format: "currency",
        },
        {
          icon: CalendarCheck,
          label: "Bookings",
          keys: ["totalBookings", "bookings", "bookingCount"],
          tone: "herb",
        },
        {
          icon: Package,
          label: "Active packages",
          keys: ["totalPackages", "packages", "packageCount", "activePackages"],
          tone: "saffron",
        },
        {
          icon: Star,
          label: "Reviews",
          keys: ["totalReviews", "reviews", "reviewCount"],
          tone: "burgundy",
        },
      ]}
    />
  );
}
