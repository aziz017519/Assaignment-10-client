import { RoleGuard } from "@/components/guards/role-guard";
import { ChatWidget } from "@/components/chat/chat-widget";

export const instant = false;
export const metadata = { title: "Customer dashboard" };

/**
 * Customer area: the assistant is customer-facing too, so the floating
 * CaterPro Assistant button is mounted here as well as on the public site.
 */
export default function CustomerDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RoleGuard allow={["customer"]}>
      {children}
      <ChatWidget />
    </RoleGuard>
  );
}
