import { redirect } from "next/navigation";

// Legacy stub — the redirect runs during render, so this segment can't be
// proven instant. Opt it out of the dev-time validation.
export const instant = false;

/**
 * Legacy route — the old admin stats page hit /stats/* endpoints that do
 * not exist on the server. Everything it showed now lives on Overview,
 * which reads /api/admin/stats + /api/admin/analytics.
 */
export default function AdminStatsPage() {
  redirect("/dashboard/admin");
}
