import { DetailSkeleton } from "@/components/ui/skeleton";

export default function BookingDetailLoading() {
  return <div aria-busy="true" aria-label="Loading booking"><DetailSkeleton /></div>;
}
