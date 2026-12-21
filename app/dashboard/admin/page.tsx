import { AdminOverview } from "@/components/admin/overview";

// RoleGuard renders its session fallback on the server pass, so this route
// can't be proven instant — opt the segment out of the dev-time validation
// (same pattern as the role layout opt-outs).
export const instant = false;

export default function AdminOverviewPage() {
  return <AdminOverview />;
}
