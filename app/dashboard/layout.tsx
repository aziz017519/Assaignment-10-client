import { RoleGuard } from "@/components/guards/role-guard";
import { DashboardShell } from "@/components/dashboard/shell";

export const metadata = {
  title: { default: "Dashboard", template: "%s · CaterPro Dashboard" },
};

/**
 * Every /dashboard route sits behind RoleGuard (any signed-in user) and the
 * shared shell. Individual role segments add their own allow={[…]} guard.
 */
export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RoleGuard>
      <DashboardShell>{children}</DashboardShell>
    </RoleGuard>
  );
}
