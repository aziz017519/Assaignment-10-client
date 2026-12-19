"use client";

import { Package, CalendarCheck, CreditCard, Star } from "lucide-react";
import { RoleOverview } from "@/components/dashboard/role-overview";

export default function ManagerOverviewPage() {
  return (
    <RoleOverview
      role="manager"
      headline="Partner dashboard"
      description="Run your catering business: publish packages, confirm bookings and collect payments."
      actions={[
        {
          href: "/dashboard/manager/packages",
          label: "My packages",
          description: "Create menus, set pricing and control what's visible.",
          icon: Package,
        },
        {
          href: "/dashboard/manager/bookings",
          label: "Booking requests",
          description: "Confirm, prepare and complete incoming event requests.",
          icon: CalendarCheck,
        },
        {
          href: "/dashboard/manager/payments",
          label: "Payments",
          description: "Track payouts and the payment status of every order.",
          icon: CreditCard,
        },
        {
          href: "/dashboard/manager/reviews",
          label: "Reviews",
          description: "See what guests said and keep your rating shining.",
          icon: Star,
        },
      ]}
    />
  );
}
