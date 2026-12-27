import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { jwt } from "better-auth/plugins";
import { MongoClient, type Db } from "mongodb";
import { z } from "zod";

/**
 * Better Auth runs *inside* this Next.js app (mounted at /api/auth/*).
 * Storage is MongoDB via the official adapter; JWTs are issued by the JWT
 * plugin and exposed at /api/auth/jwks so the Express API can verify them.
 */

// Required: the shared MongoDB Atlas database (same one the Express API uses).
// No localhost fallback — a production build must never fall back to a local DB.
const MONGODB_URI = process.env.MONGODB_URI;
if (!MONGODB_URI) {
  throw new Error(
    "MONGODB_URI is not set. Copy .env.example to .env.local for local dev, or add it under Vercel → Project → Settings → Environment Variables."
  );
}
const DB_NAME = process.env.DB_NAME || "caterpro";
const mongoUri: string = MONGODB_URI;

/**
 * Serverless-safe MongoDB access.
 *
 * - ONE client per process, cached on globalThis so hot-reloads and split
 *   bundles never create extra connection pools.
 * - The driver closes its topology permanently when a lazy connect() fails
 *   (e.g. a cold start interrupted on Vercel), after which every query throws
 *   MongoTopologyClosedError until the process restarts. We detect that state
 *   and transparently replace the client with a fresh one.
 * - better-auth's adapter gets a Proxy that always routes to the *current*
 *   database, so a replaced client is picked up without re-creating `auth`.
 */
type MongoGlobals = typeof globalThis & { __caterproMongo?: MongoClient };

function currentDb(): Db {
  const globals = globalThis as MongoGlobals;
  const existing = globals.__caterproMongo;
  // `client.topology` is undefined until the first lazy connect; after a failed
  // connect() the driver closes it, which leaves state CLOSED (isDestroyed()).
  const topology = (existing as { topology?: { isDestroyed?: () => boolean } } | undefined)?.topology;
  const poisoned = !!topology && typeof topology.isDestroyed === "function" && topology.isDestroyed();
  if (!existing || poisoned) {
    globals.__caterproMongo = new MongoClient(mongoUri, {
      maxPoolSize: 5, // serverless: keep the pool small
      minPoolSize: 0,
      serverSelectionTimeoutMS: 8_000, // fail fast so the next request can retry with a fresh client
      socketTimeoutMS: 45_000,
    });
  }
  return globals.__caterproMongo!.db(DB_NAME);
}

const db = new Proxy({} as Db, {
  get(_target, property) {
    const live = currentDb() as unknown as Record<PropertyKey, unknown>;
    const value = live[property];
    return typeof value === "function" ? (value as (...args: unknown[]) => unknown).bind(live) : value;
  },
});

// Public URL of this Next.js app. It is the Better Auth baseURL AND the JWT
// `iss` claim, so the Express API's BETTER_AUTH_JWT_ISSUER must match it
// exactly (same scheme, host and path — no trailing slash).
const configuredAppUrl = process.env.NEXT_PUBLIC_APP_URL;
if (!configuredAppUrl) {
  throw new Error(
    "NEXT_PUBLIC_APP_URL is not set. Copy .env.example to .env.local for local dev, or add it under Vercel → Project → Settings → Environment Variables."
  );
}
export const APP_URL = configuredAppUrl;
export const JWT_ISSUER = APP_URL;

// Signing secret for Better Auth sessions and JWTs. Required in every
// environment: never fall back to a built-in default in production.
const BETTER_AUTH_SECRET = process.env.BETTER_AUTH_SECRET;
if (!BETTER_AUTH_SECRET) {
  throw new Error(
    "BETTER_AUTH_SECRET is not set. Generate one with `openssl rand -base64 32`, put it in .env.local, and add it under Vercel → Project → Settings → Environment Variables."
  );
}
// Must match BETTER_AUTH_JWT_AUDIENCE on the Express API (see server .env.example).
export const JWT_AUDIENCE = "caterpro";

export const auth = betterAuth({
  appName: "CaterPro",
  secret: BETTER_AUTH_SECRET,
  baseURL: process.env.BETTER_AUTH_URL || APP_URL,
  basePath: "/api/auth",
  telemetry: { enabled: false },

  database: mongodbAdapter(db),

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    maxPasswordLength: 128,
    autoSignIn: true,
  },

  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID || "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
      scope: ["openid", "email", "profile"],
    },
  },

  user: {
    additionalFields: {
      // Privileged fields are `input: false` so a client can NEVER set them
      // during sign-up / account updates.
      role: {
        type: "string",
        required: false,
        defaultValue: "customer",
        input: false,
        returned: true,
        validator: {
          input: z.enum(["customer", "manager", "admin"]),
        },
      },
      status: {
        type: "string",
        required: false,
        defaultValue: "active",
        input: false,
        returned: true,
        validator: {
          input: z.enum(["active", "inactive"]),
        },
      },
      phone: {
        type: "string",
        required: false,
        input: true,
        returned: true,
        transform: {
          input: (value) => (value ? String(value).trim() : ""),
        },
      },
      businessInfo: {
        type: "json",
        required: false,
        input: true,
        returned: true,
      },
    },
  },

  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days
    updateAge: 60 * 60 * 24, // 1 day
    cookieCache: { enabled: true, maxAge: 60 * 5 },
  },

  plugins: [
    jwt({
      jwks: {
        // Served at /api/auth/jwks (default path)
        rotationInterval: 60 * 60 * 24 * 30,
      },
      jwt: {
        issuer: JWT_ISSUER,
        audience: JWT_AUDIENCE,
        expirationTime: "7d",
        definePayload: (session) => ({
          id: session.user.id,
          email: session.user.email,
          name: session.user.name,
          role: session.user.role ?? "customer",
          status: session.user.status ?? "active",
          image: session.user.image ?? null,
        }),
      },
    }),
  ],
});

export type Session = typeof auth.$Infer.Session;
