import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard,
  CalendarCheck,
  CreditCard,
  Bell,
  Package,
  Star,
  Users,
  BarChart3,
  Briefcase,
  Tags,
  UserRound,
} from "lucide-react";
import type { Role } from "@/lib/roles";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

/**
 * Sidebar navigation per role. Each role owns a segment under /dashboard
 * (`/dashboard/customer`, `/dashboard/manager`, `/dashboard/admin`) so the
 * matching layout can enforce the role with <RoleGuard allow={…}>.
 */
export const ROLE_NAV: Record<Role, NavItem[]> = {
  customer: [
    { href: "/dashboard/customer", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/customer/bookings", label: "My bookings", icon: CalendarCheck },
    { href: "/dashboard/customer/payments", label: "Payments", icon: CreditCard },
    { href: "/dashboard/notifications", label: "Notifications", icon: Bell },
  ],
  manager: [
    { href: "/dashboard/manager", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/manager/packages", label: "Packages", icon: Package },
    { href: "/dashboard/manager/bookings", label: "Bookings", icon: CalendarCheck },
    { href: "/dashboard/manager/payments", label: "Payments", icon: CreditCard },
    { href: "/dashboard/manager/reviews", label: "Reviews", icon: Star },
    { href: "/dashboard/manager/stats", label: "Insights", icon: BarChart3 },
    { href: "/dashboard/notifications", label: "Notifications", icon: Bell },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/admin/managers", label: "Managers", icon: Briefcase },
    { href: "/dashboard/admin/customers", label: "Customers", icon: Users },
    { href: "/dashboard/admin/packages", label: "Packages", icon: Package },
    { href: "/dashboard/admin/categories", label: "Categories", icon: Tags },
    { href: "/dashboard/admin/bookings", label: "Bookings", icon: CalendarCheck },
    { href: "/dashboard/admin/transactions", label: "Transactions", icon: CreditCard },
    { href: "/dashboard/admin/profile", label: "Profile", icon: UserRound },
  ],
};

/** Page title for the dashboard header, derived from the active nav item. */
export function titleForPath(role: Role, pathname: string): string {
  const items = ROLE_NAV[role] ?? [];
  const exact = items.find((item) => item.href === pathname);
  if (exact) return exact.label;
  // Nested routes (e.g. /dashboard/admin/bookings/123) resolve to their
  // most specific ancestor — longest prefix wins.
  const nested = items
    .filter((item) => pathname.startsWith(`${item.href}/`))
    .sort((a, b) => b.href.length - a.href.length)[0];
  return nested?.label ?? "Dashboard";
}
