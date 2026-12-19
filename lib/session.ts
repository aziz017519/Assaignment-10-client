import { cache } from "react";
import { headers } from "next/headers";
import { auth, type Session } from "@/lib/auth";
import type { Role } from "@/lib/roles";

export type { Role };
export { dashboardPathFor, roleLabel, ROLES } from "@/lib/roles";

/**
 * Server-side session reader. Wrapped in React `cache()` so layouts, pages
 * and guards in the same request share one lookup.
 */
export const getSession = cache(async (): Promise<Session | null> => {
  try {
    return await auth.api.getSession({ headers: await headers() });
  } catch {
    return null;
  }
});

/** Signed-in user with typed extra fields, or `null`. */
export async function getCurrentUser() {
  const session = await getSession();
  return session?.user ?? null;
}

export async function getCurrentRole(): Promise<Role | null> {
  const user = await getCurrentUser();
  return (user?.role as Role | undefined) ?? null;
}
