"use client";

import { Wallet, CalendarCheck, Users, Briefcase } from "lucide-react";
import { StatsDashboard } from "@/components/charts/stats-dashboard";

export default function AdminStatsPage() {
  return (
    <StatsDashboard
      scope="admin"
      revenueScope="platform"
      statusScope="platform"
      cards={[
        {
          icon: Wallet,
          label: "Total revenue",
          keys: ["totalRevenue", "revenue", "grossRevenue", "income"],
          tone: "burgundy",
          format: "currency",
        },
        {
          icon: CalendarCheck,
          label: "Total bookings",
          keys: ["totalBookings", "bookings", "bookingCount"],
          tone: "herb",
        },
        {
          icon: Users,
          label: "Customers",
          keys: ["totalCustomers", "customers", "totalUsers", "users"],
          tone: "saffron",
        },
        {
          icon: Briefcase,
          label: "Catering partners",
          keys: ["totalManagers", "managers", "managerCount"],
          tone: "burgundy",
        },
      ]}
    />
  );
}
