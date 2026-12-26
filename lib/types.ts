/**
 * Shared domain types for the CaterPro REST API (Express server at
 * NEXT_PUBLIC_API_URL). All list endpoints resolve to `Paginated<T>`.
 */

export type Role = "customer" | "manager" | "admin";
export type UserStatus = "active" | "inactive";

export interface BusinessInfo {
  businessName?: string;
  description?: string;
  address?: string;
  contactEmail?: string;
  contactPhone?: string;
  image?: string;
  website?: string;
  [key: string]: unknown;
}

export interface User {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  phone?: string | null;
  role: Role;
  status: UserStatus;
  businessInfo?: BusinessInfo | null;
  emailVerified?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface MenuItem {
  id: string;
  _id?: string;
  name: string;
  description?: string;
  /** Legacy client-side field; the server stores `foodCategory`. */
  category?: string;
  /** Server field: one of FOOD_CATEGORIES (packages/schemas.js). */
  foodCategory?: string;
  image?: string;
}

export interface Package {
  id: string;
  _id?: string;
  name: string;
  description: string;
  images: string[];
  image?: string;
  categoryId: string;
  category?: Category | string;
  categoryName?: string;
  pricePerPerson: number;
  minGuests: number;
  maxGuests?: number;
  menuItems: MenuItem[];
  /** Server sends the "Good to know" lines as a newline-separated string. */
  additionalInfo?: string;
  /** Legacy alias some older payloads used. */
  info?: string[] | string;
  managerId?: string;
  manager?: Manager | string;
  status?: "published" | "hidden";
  featured?: boolean;
  isFeatured?: boolean;
  rating?: number;
  reviewCount?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface Category {
  id: string;
  _id?: string;
  name: string;
  description?: string;
  image?: string;
  icon?: string;
  packageCount?: number;
  createdAt?: string;
}

export type BookingStatus =
  | "Pending"
  | "Confirmed"
  | "Preparation"
  | "In Progress"
  | "Completed"
  | "Cancelled"
  | "Rejected";

export type PaymentStatus = "unpaid" | "paid" | "pending" | "failed" | "refunded";

/**
 * Booking payment status as returned by the API: capitalized
 * "Unpaid" | "Paid" | "Refunded" (normalized server-side). Lowercase
 * members stay in the union because legacy responses used that casing.
 */
export type BookingPaymentStatus = PaymentStatus | "Unpaid" | "Paid" | "Refunded";

/** Package copy stored on the booking at creation time (history snapshot). */
export interface BookingPackageSnapshot {
  name?: string;
  pricePerPerson?: number;
  minGuests?: number;
  categoryName?: string;
  menuItems?: MenuItem[];
  image?: string;
}

/** Set when a booking was cancelled (reason/actor recorded server-side). */
export interface BookingCancellation {
  reason?: string;
  cancelledBy?: string;
  cancelledAt?: string;
  type?: string;
}

export interface Booking {
  id: string;
  _id?: string;
  packageId: string;
  package?: Package | string;
  packageName?: string;
  /** Snapshot of the package at booking time (server-populated). */
  packageSnapshot?: BookingPackageSnapshot | null;
  customerId?: string;
  customer?: User | string;
  customerName?: string;
  customerEmail?: string;
  managerId?: string;
  manager?: Manager | string;
  eventType: string;
  eventDate: string;
  location: string;
  guests: number;
  /** Alias of `guests` on API responses; kept for older shapes. */
  guestCount?: number;
  specialInstructions?: string;
  totalAmount: number;
  status: BookingStatus;
  paymentStatus: BookingPaymentStatus;
  /** Server-computed display label (e.g. "Awaiting Payment"). */
  paymentStatusLabel?: string;
  payment?: Payment | null;
  cancellation?: BookingCancellation | null;
  menuItems?: MenuItem[];
  createdAt: string;
  updatedAt?: string;
}

export interface Payment {
  id: string;
  _id?: string;
  bookingId: string;
  booking?: Booking | string;
  amount: number;
  currency?: string;
  status: PaymentStatus | "successful" | "pending" | "failed" | "refunded";
  method?: string;
  sessionId?: string;
  transactionId?: string;
  paidAt?: string;
  createdAt: string;
}

export interface Transaction extends Payment {
  customerName?: string;
  customerEmail?: string;
  packageName?: string;
}

export interface Review {
  id: string;
  _id?: string;
  bookingId?: string;
  packageId: string;
  packageName?: string;
  packageTitle?: string;
  customerId?: string;
  customer?: User | string;
  customerName?: string;
  rating: number;
  comment: string;
  /** Shown as a homepage testimonial when true. */
  featured?: boolean;
  createdAt: string;
}

export interface Notification {
  id: string;
  _id?: string;
  title: string;
  message: string;
  type?: "info" | "success" | "warning" | "booking" | "payment";
  read?: boolean;
  link?: string;
  createdAt: string;
}

export interface ContactMessage {
  name: string;
  email: string;
  phone?: string;
  subject?: string;
  message: string;
}

export interface Manager {
  id: string;
  _id?: string;
  name: string;
  email: string;
  image?: string | null;
  phone?: string | null;
  role: Role;
  status: UserStatus;
  businessInfo?: BusinessInfo | null;
  packageCount?: number;
  bookingCount?: number;
  createdAt?: string;
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

/**
 * Server list responses come in two shapes:
 *  - flat:  { success, data: [...] }
 *  - paged: { success, data: { data: [...], total, page, ... } }
 * Flatten the nested one so callers always see `data` as the array.
 */
function flattenListPayload(payload: unknown): Record<string, unknown> {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) return {};
  const outer = payload as Record<string, unknown>;
  const inner = outer.data;
  if (inner && typeof inner === "object" && !Array.isArray(inner)) {
    return { ...outer, ...(inner as Record<string, unknown>) };
  }
  return outer;
}

/** Some endpoints return bare arrays — normalise both shapes. */
export function unwrapList<T>(payload: unknown): { items: T[]; total: number } {
  if (Array.isArray(payload)) return { items: payload, total: payload.length };
  const data = flattenListPayload(payload);
  const items = (data.items ?? data.data ?? data.results ?? []) as T[];
  const list = Array.isArray(items) ? items : [];
  const total = Number(data.total ?? data.totalCount ?? list.length);
  return { items: list, total };
}

/** Extract a list + pagination info from any list response shape. */
export function unwrapPaginated<T>(payload: unknown, fallbackPage = 1, fallbackLimit = 12): Paginated<T> {
  if (Array.isArray(payload)) {
    return {
      items: payload,
      total: payload.length,
      page: fallbackPage,
      limit: fallbackLimit,
      totalPages: 1,
    };
  }
  const data = flattenListPayload(payload);
  const items = (data.items ?? data.data ?? data.results ?? data.packages ?? []) as T[];
  const list = Array.isArray(items) ? items : [];
  const total = Number(data.total ?? data.totalCount ?? list.length);
  const page = Number(data.page ?? data.currentPage ?? fallbackPage) || fallbackPage;
  const limit = Number(data.limit ?? data.pageSize ?? fallbackLimit) || fallbackLimit;
  const totalPages = Number(data.totalPages ?? Math.max(1, Math.ceil(total / limit)));
  return { items: list, total, page, limit, totalPages };
}

/** Pull a single record out of `{ data: ... }`-style envelopes. */
export function unwrapOne<T>(payload: unknown): T | null {
  if (!payload) return null;
  if (Array.isArray(payload)) return (payload[0] as T) ?? null;
  const data = (payload as Record<string, unknown>).data;
  if (data && typeof data === "object") return data as T;
  return payload as T;
}
