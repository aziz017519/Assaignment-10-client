import { BookingDetail } from "@/components/admin/booking-detail";

// RoleGuard renders its session fallback on the server pass, so this route
// can't be proven instant — opt the segment out of the dev-time validation.
export const instant = false;

export default async function AdminBookingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <BookingDetail id={id} />;
}
