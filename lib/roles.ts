export type Role = "customer" | "manager" | "admin";

export const ROLES: Role[] = ["customer", "manager", "admin"];

/** Human label for a role badge. */
export function roleLabel(role: string | null | undefined) {
  switch (role) {
    case "admin":
      return "Administrator";
    case "manager":
      return "Catering Manager";
    default:
      return "Customer";
  }
}

/** Where each role lands after signing in. */
export function dashboardPathFor(role: Role | string | null | undefined): string {
  switch (role) {
    case "admin":
      return "/dashboard/admin";
    case "manager":
      return "/dashboard/manager";
    default:
      return "/dashboard/customer";
  }
}
