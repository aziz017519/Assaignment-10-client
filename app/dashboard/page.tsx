"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { dashboardPathFor } from "@/lib/roles";
import { LoadingBlock } from "@/components/ui/spinner";

/**
 * /dashboard is a dispatcher: it resolves the session and sends the user to
 * the landing page for their role.
 */
export default function DashboardIndexPage() {
  const router = useRouter();
  const { data, isPending } = authClient.useSession();

  useEffect(() => {
    if (isPending) return;
    const role = data?.user?.role;
    router.replace(role ? dashboardPathFor(role) : "/login");
  }, [isPending, data, router]);

  return <LoadingBlock label="Opening your dashboard…" />;
}
