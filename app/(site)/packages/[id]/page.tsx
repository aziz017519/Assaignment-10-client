import type { Metadata } from "next";
import { PackageDetail } from "@/components/packages/package-detail";

export const metadata: Metadata = {
  title: "Package details",
  description:
    "View the full menu, guest limits, reviews and pricing for this catering package, then request your date in minutes.",
};

export default async function PackageDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <PackageDetail id={id} />;
}
