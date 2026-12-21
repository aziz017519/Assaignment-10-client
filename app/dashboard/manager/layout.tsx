import { RoleGuard } from "@/components/guards/role-guard";

// Same opt-out as the customer layout: RoleGuard can't pass Next's
// instant-navigation segment validation in dev.
export const instant = false;
export const metadata = { title: "Manager dashboard" };

export default function ManagerDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <RoleGuard allow={["manager"]}>{children}</RoleGuard>;
}
