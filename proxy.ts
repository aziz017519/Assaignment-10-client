import { NextResponse, type NextRequest } from "next/server";

/**
 * Next.js 16 proxy (formerly middleware) — first line of route protection.
 *
 * It only checks for the *presence* of a Better Auth session cookie so that
 * signed-in users refreshing a private route are never bounced to /login.
 * Expiry and role checks happen after the session resolves (RoleGuard),
 * which avoids redirect loops.
 */

const SESSION_COOKIE_CANDIDATES = [
  "better-auth.session_token",
  "__Secure-better-auth.session_token",
];

const PROTECTED_PREFIXES = ["/dashboard"];

function hasSessionCookie(request: NextRequest) {
  return SESSION_COOKIE_CANDIDATES.some((name) => Boolean(request.cookies.get(name)));
}

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );

  if (isProtected && !hasSessionCookie(request)) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", `${pathname}${search}`);
    return NextResponse.redirect(loginUrl);
  }

  // Never let an authenticated browser sit on the sign-in screens.
  if (
    (pathname === "/login" || pathname === "/register") &&
    hasSessionCookie(request) &&
    request.nextUrl.searchParams.get("force") !== "1"
  ) {
    // Hand off to the client: the cookie may be stale/expired, and the auth
    // pages decide whether to bounce to the dashboard once the session is
    // confirmed. Nothing is redirected here to avoid a redirect loop.
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/dashboard"],
};
