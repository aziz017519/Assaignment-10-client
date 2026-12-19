import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { jwt } from "better-auth/plugins";
import { MongoClient } from "mongodb";
import { z } from "zod";

/**
 * Better Auth runs *inside* this Next.js app (mounted at /api/auth/*).
 * Storage is MongoDB via the official adapter; JWTs are issued by the JWT
 * plugin and exposed at /api/auth/jwks so the Express API can verify them.
 */

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017";
const DB_NAME = process.env.DB_NAME || "caterpro";

const client = new MongoClient(MONGODB_URI);
const db = client.db(DB_NAME);

export const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
export const JWT_ISSUER = APP_URL;
// Must match BETTER_AUTH_JWT_AUDIENCE on the Express API (see server .env.example).
export const JWT_AUDIENCE = "caterpro";

export const auth = betterAuth({
  appName: "CaterPro",
  secret: process.env.BETTER_AUTH_SECRET || "caterpro-dev-secret-change-me",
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
