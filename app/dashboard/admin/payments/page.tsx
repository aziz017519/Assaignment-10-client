import { redirect } from "next/navigation";

// Legacy stub — the redirect runs during render, so this segment can't be
// proven instant. Opt it out of the dev-time validation.
export const instant = false;

/** Legacy route — transactions now live at /dashboard/admin/transactions. */
export default function AdminPaymentsPage() {
  redirect("/dashboard/admin/transactions");
}
