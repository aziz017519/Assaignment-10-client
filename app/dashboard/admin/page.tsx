"use client";

import { Briefcase, Users, CalendarCheck, BarChart3 } from "lucide-react";
import { RoleOverview } from "@/components/dashboard/role-overview";

export default function AdminOverviewPage() {
  return (
    <RoleOverview
      role="admin"
      headline="Control center"
      description="Oversee the whole platform: partners, customers, bookings and revenue at a glance."
      actions={[
        {
          href: "/dashboard/admin/managers",
          label: "Catering partners",
          description: "Approve managers and keep business profiles healthy.",
          icon: Briefcase,
        },
        {
          href: "/dashboard/admin/customers",
          label: "Customers",
          description: "Browse accounts, roles and customer activity.",
          icon: Users,
        },
        {
          href: "/dashboard/admin/bookings",
          label: "All bookings",
          description: "Monitor every request across the platform.",
          icon: CalendarCheck,
        },
        {
          href: "/dashboard/admin/stats",
          label: "Analytics",
          description: "Revenue trends, booking funnels and popular packages.",
          icon: BarChart3,
        },
      ]}
    />
  );
}
