"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import type { Role } from "@/lib/roles";
import { LoadingBlock } from "@/components/ui/spinner";

/**
 * Client-side route guard.
 *
 *  - waits for the session to resolve BEFORE redirecting, so refreshing a
 *    private route never bounces a signed-in user back to /login
 *  - anonymous  -> /login?next=…
 *  - wrong role -> /unauthorized
 */
export function RoleGuard({
  allow,
  children,
  fallback,
}: {
  /** Roles allowed to view this subtree. Omit to require any session. */
  allow?: Role[];
  children: React.ReactNode;
  fallback?: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { data, isPending } = authClient.useSession();

  const user = data?.user;
  const role = (user?.role as Role | undefined) ?? null;
  const allowed =
    !user
      ? false
      : !allow || allow.length === 0
        ? true
        : allow.includes(role as Role);

  useEffect(() => {
    // Still loading: never redirect (this is what keeps refreshes safe).
    if (isPending) return;

    if (!user) {
      // `window` is safe here — this effect only runs in the browser.
      const query = typeof window !== "undefined" ? window.location.search : "";
      const next = encodeURIComponent(`${pathname}${query}`);
      router.replace(`/login?next=${next}`);
      return;
    }

    if (!allowed) {
      router.replace("/unauthorized");
    }
  }, [isPending, user, allowed, router, pathname]);

  if (isPending) {
    return <>{fallback ?? <LoadingBlock label="Checking your session…" />}</>;
  }

  if (!user) {
    // Redirect in flight — hold the layout so nothing private flashes.
    return <>{fallback ?? <LoadingBlock label="Taking you to sign in…" />}</>;
  }

  if (!allowed) {
    return <>{fallback ?? <LoadingBlock label="Checking access…" />}</>;
  }

  return <>{children}</>;
}
