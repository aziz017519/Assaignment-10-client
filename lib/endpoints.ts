/**
 * Central registry of Express API endpoints used by this client.
 * Keeping them in one place makes the server contract obvious and makes
 * missing endpoints easy to report.
 */
export const endpoints = {
  // Packages
  packages: {
    list: (query = "") => `/packages${query}`,
    featured: "/packages/featured",
    detail: (id: string) => `/packages/${id}`,
    create: "/packages",
    update: (id: string) => `/packages/${id}`,
    remove: (id: string) => `/packages/${id}`,
    mine: (query = "") => `/packages/manager${query}`,
    admin: (query = "") => `/packages/admin${query}`,
    stats: (id: string) => `/packages/${id}/stats`,
  },

  // Categories
  categories: {
    list: (query = "") => `/categories${query}`,
    create: "/categories",
    update: (id: string) => `/categories/${id}`,
    remove: (id: string) => `/categories/${id}`,
  },

  // Bookings
  bookings: {
    list: (query = "") => `/bookings${query}`,
    detail: (id: string) => `/bookings/${id}`,
    create: "/bookings",
    // Cancelling and every workflow transition go through PATCH /bookings/:id/status
    // (there are no /cancel or /advance routes on the server).
    updateStatus: (id: string) => `/bookings/${id}/status`,
    // Role-scoped list: GET /bookings returns own bookings for customers,
    // own-package bookings for managers, everything for admins.
    // (There is no /bookings/my or /bookings/manager — those would match
    // the /:id route and fail validation with "Invalid id".)
    mine: (query = "") => `/bookings${query}`,
    manager: (query = "") => `/bookings${query}`,
    review: (id: string) => `/bookings/${id}/review`,
  },

  // Payments
  payments: {
    createSession: "/payments/create-session",
    verify: "/payments/verify",
    detail: (id: string) => `/payments/${id}`,
    mine: (query = "") => `/payments/my${query}`,
    manager: (query = "") => `/payments/manager${query}`,
    all: (query = "") => `/payments${query}`,
    stats: "/payments/stats",
  },

  // Reviews / testimonials
  reviews: {
    list: (query = "") => `/reviews${query}`,
    featured: (limit = 6) => `/reviews?featured=true&limit=${limit}`,
    package: (id: string) => `/packages/${id}/reviews`,
    manager: (query = "") => `/reviews/manager${query}`,
    create: "/reviews",
    update: (id: string) => `/reviews/${id}`,
    remove: (id: string) => `/reviews/${id}`,
  },

  // Notifications
  notifications: {
    list: (query = "") => `/notifications${query}`,
    unreadCount: "/notifications/unread-count",
    markRead: (id: string) => `/notifications/${id}/read`,
    markAllRead: "/notifications/read-all",
  },

  // Users / managers / customers
  users: {
    me: "/users/me",
    updateProfile: (id: string) => `/users/${id}`,
    managers: (query = "") => `/users/managers${query}`,
    customers: (query = "") => `/users/customers${query}`,
    createManager: "/users/managers",
    updateRole: (id: string) => `/users/${id}/role`,
    updateStatus: (id: string) => `/users/${id}/status`,
    detail: (id: string) => `/users/${id}`,
  },

  // Analytics / dashboards
  stats: {
    customer: (query = "") => `/stats/customer${query}`,
    manager: (query = "") => `/stats/manager${query}`,
    admin: (query = "") => `/stats/admin${query}`,
    monthlyRevenue: (query = "") => `/stats/revenue/monthly${query}`,
    statusDistribution: (query = "") => `/stats/bookings/status${query}`,
    popularPackages: (query = "") => `/stats/packages/popular${query}`,
  },

  // Misc
  contact: "/contact",
  aiChat: "/ai/chat",
} as const;
