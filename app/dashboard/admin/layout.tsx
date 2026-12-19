import { RoleGuard } from "@/components/guards/role-guard";

export const metadata = { title: "Admin dashboard" };

export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <RoleGuard allow={["admin"]}>{children}</RoleGuard>;
}
