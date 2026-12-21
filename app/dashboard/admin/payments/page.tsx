import { redirect } from "next/navigation";

/** Legacy route — transactions now live at /dashboard/admin/transactions. */
export default function AdminPaymentsPage() {
  redirect("/dashboard/admin/transactions");
}
