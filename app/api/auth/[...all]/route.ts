import { auth } from "@/lib/auth";

/**
 * Better Auth route handler — everything under /api/auth/* lands here
 * (sign-up, sign-in, sign-out, session, Google OAuth, JWKS, ...).
 *
 * Note: this project runs with `cacheComponents: true`, so route segment
 * config exports such as `runtime` / `dynamic` are not allowed here.
 */
const handler = auth.handler;

export { handler as GET, handler as POST };
