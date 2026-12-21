import { AdminCustomers } from "@/components/admin/customers";

// RoleGuard renders its session fallback on the server pass, so this route
// can't be proven instant — opt the segment out of the dev-time validation.
export const instant = false;

export default function AdminCustomersPage() {
  return <AdminCustomers />;
}
