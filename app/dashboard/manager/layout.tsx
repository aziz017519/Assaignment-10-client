import { RoleGuard } from "@/components/guards/role-guard";

export const metadata = { title: "Manager dashboard" };

export default function ManagerDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <RoleGuard allow={["manager"]}>{children}</RoleGuard>;
}
