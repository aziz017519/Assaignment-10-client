import { DetailSkeleton } from "@/components/ui/skeleton";

export default function AdminBookingDetailLoading() {
  return <div aria-busy="true" aria-label="Loading booking"><DetailSkeleton /></div>;
}
