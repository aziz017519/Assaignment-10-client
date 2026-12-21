"use client";

import { Wallet, CalendarCheck, Package, Check } from "lucide-react";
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
          keys: ["bookingRequests", "totalBookings", "bookings", "bookingCount"],
          tone: "herb",
        },
        {
          icon: Package,
          label: "Active packages",
          keys: ["packages", "totalPackages", "packageCount", "activePackages"],
          tone: "saffron",
        },
        {
          icon: Check,
          label: "Completed events",
          keys: ["completed", "completedEvents"],
          tone: "burgundy",
        },
      ]}
    />
  );
}
