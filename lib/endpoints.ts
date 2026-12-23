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
    mine: (query = "") => `/packages/mine${query}`,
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
    // Profile read/update live at /users/profile — there is no /users/me
    // or GET /users/:id route on the server.
    me: "/users/profile",
    updateProfile: "/users/profile",
    managers: (query = "") => `/users/managers${query}`,
    customers: (query = "") => `/users/customers${query}`,
    createManager: "/users/managers",
    updateRole: (id: string) => `/users/${id}/role`,
    updateStatus: (id: string) => `/users/${id}/status`,
    detail: (id: string) => `/users/${id}`,
  },

  // Admin — every route is verifyJWT + requireRole("admin") on the server.
  // All admin list responses are paginated: { data, total, page, totalPages }.
  admin: {
    // Overview
    stats: "/admin/stats",
    analytics: "/admin/analytics",

    // Managers (search/status/page) + create-or-authorize + detail + status
    managers: (query = "") => `/admin/managers${query}`,
    createManager: "/admin/managers",
    managerDetail: (id: string) => `/admin/managers/${id}`,
    managerStatus: (id: string) => `/admin/managers/${id}/status`,

    // Customers (search/page) + detail; role changes go through /admin/users
    customers: (query = "") => `/admin/customers${query}`,
    customerDetail: (id: string) => `/admin/customers/${id}`,
    changeRole: (id: string) => `/admin/users/${id}/role`,

    // Packages (search/category/managerId/visibility/page)
    packages: (query = "") => `/admin/packages${query}`,
    packageDetail: (id: string) => `/admin/packages/${id}`,
    updatePackage: (id: string) => `/admin/packages/${id}`,
    packageVisibility: (id: string) => `/admin/packages/${id}/visibility`,
    packageFeatured: (id: string) => `/admin/packages/${id}/featured`,
    removePackage: (id: string) => `/admin/packages/${id}`,

    // Categories CRUD (public reads stay at /categories)
    categories: "/admin/categories",
    createCategory: "/admin/categories",
    updateCategory: (id: string) => `/admin/categories/${id}`,
    removeCategory: (id: string) => `/admin/categories/${id}`,

    // Bookings (search by customer, manager/date/status/payment filters)
    bookings: (query = "") => `/admin/bookings${query}`,
    bookingDetail: (id: string) => `/admin/bookings/${id}`,
    flagBooking: (id: string) => `/admin/bookings/${id}/flag`,
    resolveBooking: (id: string) => `/admin/bookings/${id}/resolve`,
    cancelBooking: (id: string) => `/admin/bookings/${id}/cancel`,

    // Transactions (status tabs + search) + summary + detail
    transactions: (query = "") => `/admin/transactions${query}`,
    transactionSummary: "/admin/transactions/summary",
    transactionDetail: (id: string) => `/admin/transactions/${id}`,

    // Completed bookings with an unpaid balance
    awaitingPayment: (query = "") => `/admin/awaiting-payment${query}`,
  },

  // Role-aware analytics (admin / manager / customer) — one endpoint powers
  // every dashboard's charts. The legacy /stats/* routes do not exist.
  analytics: "/analytics",

  // Misc
  contact: "/contact",

  // CaterPro Assistant — public chat (no auth). Body: { message, history[] },
  // response: { reply, packages[] }. The older /ai/chat route still exists on
  // the server but the client no longer uses it.
  assistantChat: "/assistant/chat",
} as const;
