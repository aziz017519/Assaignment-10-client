"use client";

import { CalendarCheck, CreditCard, Bell, UtensilsCrossed } from "lucide-react";
import { RoleOverview } from "@/components/dashboard/role-overview";

export default function CustomerOverviewPage() {
  return (
    <RoleOverview
      role="customer"
      headline="Welcome back"
      description="Plan your next event, track booking requests and keep every payment in one place."
      actions={[
        {
          href: "/packages",
          label: "Browse packages",
          description: "Find the right menu and caterer for your occasion.",
          icon: UtensilsCrossed,
        },
        {
          href: "/dashboard/customer/bookings",
          label: "My bookings",
          description: "View upcoming events and follow each booking's status.",
          icon: CalendarCheck,
        },
        {
          href: "/dashboard/customer/payments",
          label: "Payments",
          description: "Review receipts and pay balances for confirmed bookings.",
          icon: CreditCard,
        },
        {
          href: "/dashboard/customer/notifications",
          label: "Notifications",
          description: "Caterer replies, status changes and payment reminders.",
          icon: Bell,
        },
      ]}
    />
  );
}
