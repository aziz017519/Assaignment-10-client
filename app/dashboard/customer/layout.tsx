import { RoleGuard } from "@/components/guards/role-guard";
export const instant = false;
export const metadata = { title: "Customer dashboard" };

export default function CustomerDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <RoleGuard allow={["customer"]}>{children}</RoleGuard>;
}
