"use client";

import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields, jwtClient } from "better-auth/client/plugins";

/**
 * Better Auth client (browser side). `jwtClient` mirrors the server JWT
 * plugin; `inferAdditionalFields` gives `session.user.role` / `.status`
 * proper TypeScript types without widening the whole client.
 *
 * `baseURL: ""` is deliberate: better-auth then falls back to
 * `window.location.origin` at RUNTIME, so no environment URL is ever baked
 * into the build. The previous `NEXT_PUBLIC_APP_URL` value was inlined at
 * build time — with `http://localhost:3000` in the Vercel env the deployed
 * site called `http://localhost:3000/api/auth/*` from the browser.
 * (`NEXT_PUBLIC_APP_URL` is still used server-side by lib/auth.ts for the
 * Better Auth baseURL and the JWT `iss` claim.)
 */
export const authClient = createAuthClient({
  baseURL: "",
  plugins: [
    inferAdditionalFields({
      user: {
        role: {
          type: "string",
          defaultValue: "customer",
          input: false,
        },
        status: {
          type: "string",
          defaultValue: "active",
          input: false,
        },
        phone: { type: "string", required: false },
        businessInfo: { type: "json", required: false },
      },
    }),
    jwtClient(),
  ],
});

const TOKEN_ENDPOINT = "/api/auth/token";
const TOKEN_CACHE_MS = 4 * 60 * 1000; // re-fetch well before the session rotates

let cachedToken: { value: string; at: number } | null = null;
/** One shared probe at a time: page loads fire several API calls in parallel. */
let inflightToken: Promise<string | null> | null = null;

/** Better Auth answers get-session with a JSON `null` body when signed out. */
function hasSession(data: unknown): boolean {
  const value = data as { session?: unknown; user?: unknown } | null | undefined;
  return Boolean(value && (value.session || value.user));
}

async function requestToken(): Promise<string | null> {
  try {
    // GET /api/auth/token responds 401 for anonymous visitors, which shows
    // up as a console error on every public page. GET /api/auth/get-session
    // answers the same question with 200 + a null body, so probe the session
    // first and only hit the token endpoint when a session actually exists.
    try {
      const { data } = await authClient.getSession();
      if (!hasSession(data)) {
        cachedToken = null;
        return null;
      }
    } catch {
      // Session probe failed — fall through and let the token endpoint decide.
    }

    const res = await fetch(TOKEN_ENDPOINT, {
      credentials: "include",
      headers: { Accept: "application/json" },
      cache: "no-store",
    });
    if (!res.ok) {
      cachedToken = null;
      return null;
    }
    const json = (await res.json()) as { token?: string };
    const token = json?.token ?? null;
    cachedToken = token ? { value: token, at: Date.now() } : null;
    return token;
  } catch {
    cachedToken = null;
    return null;
  }
}

/**
 * Returns the signed JWT for the current session (or `null` when signed out).
 * The JWT plugin exposes GET /api/auth/token which signs a fresh token from
 * the session cookie; signed-out callers never reach that endpoint.
 */
export async function getToken(options?: { fresh?: boolean }): Promise<string | null> {
  if (typeof window === "undefined") return null;

  if (
    !options?.fresh &&
    cachedToken &&
    Date.now() - cachedToken.at < TOKEN_CACHE_MS
  ) {
    return cachedToken.value;
  }

  // Share one in-flight request between concurrent callers (parallel
  // react-query fetches on mount) so a page load makes a single probe.
  if (inflightToken) return inflightToken;
  inflightToken = requestToken().finally(() => {
    inflightToken = null;
  });
  return inflightToken;
}

/** Drop the cached JWT (called on sign-out / role change). */
export function clearTokenCache() {
  cachedToken = null;
}

/** Convenience alias: `await authClientToken()` */
export const authClientToken = getToken;
