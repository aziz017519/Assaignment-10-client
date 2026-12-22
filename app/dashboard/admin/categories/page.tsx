import { AdminCategories } from "@/components/admin/categories";

// RoleGuard renders its session fallback on the server pass, so this route
// can't be proven instant — opt the segment out of the dev-time validation.
export const instant = false;

export default function AdminCategoriesPage() {
  return <AdminCategories />;
}
