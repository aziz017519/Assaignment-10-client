import toast from "react-hot-toast";
import { getToken, clearTokenCache } from "@/lib/auth-client";

/**
 * Base URL of the Express REST API. Required in every environment — set it in
 * `.env.local` for development and in Vercel → Settings → Environment Variables
 * for production. There is deliberately no localhost fallback so a production
 * build can never silently point at a developer machine.
 */
const configuredApiUrl = process.env.NEXT_PUBLIC_API_URL;
if (!configuredApiUrl) {
  throw new Error(
    "NEXT_PUBLIC_API_URL is not set. Copy .env.example to .env.local for local dev, or add it under Vercel → Project → Settings → Environment Variables."
  );
}

/**
 * Every Express route is mounted under `/api` (app.js: `app.use("/api", …)`),
 * so the API base MUST end with `/api`. Accept both `https://host` and
 * `https://host/api` in NEXT_PUBLIC_API_URL — a missing `/api` suffix in the
 * Vercel env used to turn every request into `404 Route not found`.
 */
function normalizeApiBase(value: string) {
  const trimmed = value.trim().replace(/\/+$/, "");
  return /\/api$/i.test(trimmed) ? trimmed : `${trimmed}/api`;
}

export const API_BASE = normalizeApiBase(configuredApiUrl);

/** A server validation error: { field: "menuItems.0.foodCategory", message: "…" }. */
export interface FieldError {
  field: string;
  message: string;
}

export class ApiError extends Error {
  status: number;
  /** Per-field validation errors from a 400 response, when the server sent them. */
  errors: FieldError[] | null;
  constructor(message: string, status: number, errors: FieldError[] | null = null) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
  }
}

export interface ApiOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  /** Attach the Better Auth JWT (default: true). */
  auth?: boolean;
  headers?: Record<string, string>;
  signal?: AbortSignal;
  cache?: RequestCache;
  /** Suppress the automatic toast (the caller shows its own). */
  quiet?: boolean;
  /** Force a redirect to /unauthorized on 403 (default: GET only). */
  redirectOn403?: boolean;
}

function resolveUrl(path: string) {
  if (/^https?:\/\//i.test(path)) return path;
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${API_BASE}${normalized}`;
}

/** Serialise query params, dropping empty values. */
export function buildQuery(
  params: Record<string, string | number | boolean | undefined | null>
) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") return;
    search.append(key, String(value));
  });
  const qs = search.toString();
  return qs ? `?${qs}` : "";
}

function friendlyMessage(payload: unknown, status: number): string {
  if (payload && typeof payload === "object") {
    const p = payload as Record<string, unknown>;
    const direct =
      (typeof p.message === "string" && p.message) ||
      (typeof p.error === "string" && p.error) ||
      (p.error && typeof p.error === "object" && typeof (p.error as Record<string, unknown>).message === "string"
        ? String((p.error as Record<string, unknown>).message)
        : "") ||
      (Array.isArray(p.errors) && p.errors.length
        ? String((p.errors[0] as Record<string, unknown>)?.message ?? p.errors[0])
        : "");
    if (direct) return direct;
  }

  const map: Record<number, string> = {
    400: "The request was rejected. Please check the form and try again.",
    401: "Your session expired. Please sign in again.",
    403: "You don't have permission to do that.",
    404: "We couldn't find what you were looking for.",
    409: "That change conflicts with existing data.",
    422: "Some of the details are invalid. Please review the form.",
    429: "Too many attempts. Please wait a moment and try again.",
    500: "The server had a hiccup. Please try again shortly.",
    502: "The service is temporarily unavailable.",
    503: "The service is temporarily unavailable.",
  };
  return map[status] || "Something went wrong. Please try again.";
}

/** Pull { field, message } entries out of a validation error payload. */
function extractFieldErrors(payload: unknown): FieldError[] | null {
  if (!payload || typeof payload !== "object") return null;
  const errs = (payload as Record<string, unknown>).errors;
  if (!Array.isArray(errs)) return null;
  const mapped: FieldError[] = [];
  for (const e of errs) {
    if (e && typeof e === "object") {
      const f = e as Record<string, unknown>;
      if (typeof f.field === "string" && typeof f.message === "string") {
        mapped.push({ field: f.field, message: f.message });
      }
    }
  }
  return mapped.length > 0 ? mapped : null;
}

/** Prevents parallel 401s (or repeated polls) from stacking redirects. */
let redirectingToLogin = false;

function handleUnauthorized() {
  clearTokenCache();
  if (typeof window === "undefined" || redirectingToLogin) return;
  const path = window.location.pathname + window.location.search;
  if (path.startsWith("/login")) return;
  redirectingToLogin = true;
  toast.error("Your session expired. Please sign in again.");
  const next = encodeURIComponent(path);
  window.location.href = `/login?next=${next}`;
}

function handleForbidden() {
  if (typeof window === "undefined") return;
  if (window.location.pathname.startsWith("/unauthorized")) return;
  toast.error("You don't have permission to access that area.");
  window.location.href = "/unauthorized";
}

/**
 * Fetch wrapper for the CaterPro API:
 *  - prefixes NEXT_PUBLIC_API_URL
 *  - attaches `Authorization: Bearer <jwt>` for protected requests
 *  - turns 401/403 into toasts + redirects
 *  - normalises server error messages into friendly copy
 */
export async function apiFetch<T = unknown>(
  path: string,
  options: ApiOptions = {}
): Promise<T> {
  const {
    method = "GET",
    body,
    auth = true,
    headers = {},
    signal,
    cache = "no-store",
    quiet = false,
    redirectOn403,
  } = options;

  const requestHeaders: Record<string, string> = {
    Accept: "application/json",
    ...headers,
  };

  if (body !== undefined && !(body instanceof FormData)) {
    requestHeaders["Content-Type"] = "application/json";
  }

  if (auth) {
    const token = await getToken();
    if (token) requestHeaders.Authorization = `Bearer ${token}`;
  }

  let response: Response;
  try {
    response = await fetch(resolveUrl(path), {
      method,
      headers: requestHeaders,
      cache,
      signal,
      body:
        body === undefined
          ? undefined
          : body instanceof FormData
            ? body
            : JSON.stringify(body),
    });
  } catch (error) {
    if ((error as Error).name === "AbortError") throw error;
    if (!quiet) toast.error("Can't reach the server. Check your connection.");
    throw new ApiError("Network request failed", 0);
  }

  if (response.status === 401) {
    if (!quiet) handleUnauthorized();
    throw new ApiError("Unauthorized", 401);
  }

  if (response.status === 403) {
    const shouldRedirect =
      redirectOn403 ?? method === "GET";
    if (!quiet) {
      if (shouldRedirect) handleForbidden();
      else toast.error("You don't have permission to do that.");
    }
    throw new ApiError("Forbidden", 403);
  }

  if (response.status === 204) return undefined as T;

  let payload: unknown = null;
  const text = await response.text();
  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = text;
    }
  }

  if (!response.ok) {
    const message = friendlyMessage(payload, response.status);
    if (!quiet) toast.error(message);
    throw new ApiError(message, response.status, extractFieldErrors(payload));
  }

  return payload as T;
}

export const api = {
  get: <T = unknown>(path: string, options?: Omit<ApiOptions, "method" | "body">) =>
    apiFetch<T>(path, { ...options, method: "GET" }),
  post: <T = unknown>(path: string, body?: unknown, options?: Omit<ApiOptions, "method" | "body">) =>
    apiFetch<T>(path, { ...options, method: "POST", body }),
  put: <T = unknown>(path: string, body?: unknown, options?: Omit<ApiOptions, "method" | "body">) =>
    apiFetch<T>(path, { ...options, method: "PUT", body }),
  patch: <T = unknown>(path: string, body?: unknown, options?: Omit<ApiOptions, "method" | "body">) =>
    apiFetch<T>(path, { ...options, method: "PATCH", body }),
  delete: <T = unknown>(path: string, options?: Omit<ApiOptions, "method" | "body">) =>
    apiFetch<T>(path, { ...options, method: "DELETE" }),
};
