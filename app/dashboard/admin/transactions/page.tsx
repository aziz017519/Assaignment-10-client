import { AdminTransactions } from "@/components/admin/transactions";

// RoleGuard renders its session fallback on the server pass, so this route
// can't be proven instant — opt the segment out of the dev-time validation.
export const instant = false;

export default async function AdminTransactionsPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const { tab } = await searchParams;
  return <AdminTransactions initialTab={tab ?? "all"} />;
}
