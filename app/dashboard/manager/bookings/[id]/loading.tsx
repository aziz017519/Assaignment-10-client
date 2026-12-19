import { DetailSkeleton } from "@/components/ui/skeleton";

export default function ManagerBookingDetailLoading() {
  return <div aria-busy="true" aria-label="Loading booking"><DetailSkeleton /></div>;
}
