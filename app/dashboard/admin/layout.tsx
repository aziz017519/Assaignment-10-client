import { RoleGuard } from "@/components/guards/role-guard";

// Opt out of instant-navigation validation: RoleGuard is a client segment
// that must render on the server pass, which the validator can't prove.
export const instant = false;
export const metadata = { title: "Admin dashboard" };

export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <RoleGuard allow={["admin"]}>{children}</RoleGuard>;
}
