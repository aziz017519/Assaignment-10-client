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
 *
 * The session can only be resolved in the browser, so during the server
 * render `isPending` is always true. We MUST render `{children}` there:
 * returning a loading state instead drops every child segment from the
 * render tree (Next.js instant-navigation validation error) and would flash
 * private data only if it were fetched server-side — it isn't: pages fetch
 * client-side with the caller's JWT, and the API enforces roles itself.
 * The loading/redirect UI is shown only after the session has resolved and
 * the visitor is not allowed in.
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

  // While the session is pending (always the case during SSR/prerender)
  // render the subtree so child segments stay in the render tree. The page
  // itself shows its own loading state — no data exists yet.
  if (isPending) {
    return <>{children}</>;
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
