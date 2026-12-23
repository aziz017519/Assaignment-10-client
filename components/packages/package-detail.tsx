"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowLeft,
  Star,
  Users,
  Clock,
  CheckCircle2,
  ShieldCheck,
} from "lucide-react";
import { api } from "@/lib/api";
import { endpoints } from "@/lib/endpoints";
import { unwrapList, unwrapOne, type Package, type Review } from "@/lib/types";
import { fallbackImage, formatCurrency, truncate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BookingDialog } from "@/components/packages/booking-dialog";
import { Stagger, Reveal } from "@/components/motion";

function DetailSkeleton() {
  return (
    <div className="space-y-8">
      <Skeleton className="h-5 w-32" />
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="space-y-4">
          <Skeleton className="aspect-[16/10] w-full" />
          <Skeleton className="h-8 w-2/3" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
        </div>
        <Skeleton className="h-72 w-full" />
      </div>
    </div>
  );
}

function ReviewStars({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5 text-saffron-400" aria-label={`${rating} out of 5 stars`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={`size-4 ${i < rating ? "fill-current" : "text-border"}`}
        />
      ))}
    </div>
  );
}

function PackageReviews({ packageId }: { packageId: string }) {
  const { data, isLoading } = useQuery({
    queryKey: ["packages", packageId, "reviews"],
    queryFn: () =>
      api
        .get(endpoints.reviews.package(packageId))
        .then((res) => unwrapList<Review>(res).items),
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-20 w-full" />
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <EmptyState
        title="No reviews yet"
        description="Reviews appear after the first completed booking for this package."
      />
    );
  }

  return (
    <ul className="space-y-4">
      {data.map((review) => {
        const customer =
          typeof review.customer === "object"
            ? review.customer?.name
            : review.customerName;
        return (
          <li
            key={review.id}
            className="rounded-xl border border-border bg-card p-5 shadow-soft"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-semibold text-ink-900">{customer ?? "Guest"}</span>
              <span className="text-xs text-ink-400">
                {new Date(review.createdAt).toLocaleDateString("en-GB", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })}
              </span>
            </div>
            <div className="mt-2">
              <ReviewStars rating={review.rating} />
            </div>
            <p className="mt-2 text-sm leading-relaxed text-ink-700">
              {review.comment}
            </p>
          </li>
        );
      })}
    </ul>
  );
}

export function PackageDetail({ id }: { id: string }) {
  const [activeImage, setActiveImage] = useState(0);

  const { data: pkg, isLoading, isError } = useQuery({
    queryKey: ["packages", "detail", id],
    queryFn: () =>
      api.get(endpoints.packages.detail(id)).then((res) => unwrapOne<Package>(res)),
  });

  if (isLoading) {
    return (
      <div className="section">
        <div className="container-page">
          <DetailSkeleton />
        </div>
      </div>
    );
  }

  if (isError || !pkg) {
    return (
      <div className="section">
        <div className="container-page">
          <EmptyState
            title="Package not found"
            description="This package may have been removed or is no longer available."
            actionLabel="Back to all packages"
            actionHref="/packages"
          />
        </div>
      </div>
    );
  }

  const images =
    pkg.images && pkg.images.length > 0
      ? pkg.images
      : [pkg.image || fallbackImage(pkg.id || pkg.name)];

  const categoryName =
    typeof pkg.category === "string"
      ? pkg.category
      : pkg.category?.name || pkg.categoryName;

  const menuItems = pkg.menuItems ?? [];
  // The server stores the "Good to know" lines as `additionalInfo` (newline-separated).
  const rawInfo = pkg.additionalInfo ?? pkg.info;
  const infoList = Array.isArray(rawInfo)
    ? rawInfo
    : typeof rawInfo === "string" && rawInfo
      ? rawInfo.split("\n").filter(Boolean)
      : [];

  const managerName =
    typeof pkg.manager === "object" ? pkg.manager?.name : undefined;

  return (
    <div className="section">
      <div className="container-page">
        <Link
          href="/packages"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-burgundy-700 hover:underline"
        >
          <ArrowLeft className="size-4" aria-hidden />
          All packages
        </Link>

        <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
          {/* --- Main column --------------------------------------------- */}
          <div>
            {/* Gallery */}
            <div className="overflow-hidden rounded-xl border border-border bg-cream-100 shadow-soft">
              <div className="relative aspect-[16/10] bg-cream-200">
                <Image
                  src={images[activeImage]}
                  alt={pkg.name}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 66vw"
                  className="object-cover"
                />
                {categoryName ? (
                  <span className="absolute left-4 top-4">
                    <Badge variant="accent" className="shadow-soft">
                      {categoryName}
                    </Badge>
                  </span>
                ) : null}
              </div>

              {images.length > 1 ? (
                <div className="flex gap-2 overflow-x-auto p-3 hide-scrollbar">
                  {images.map((src, index) => (
                    <button
                      key={`${src}-${index}`}
                      type="button"
                      onClick={() => setActiveImage(index)}
                      aria-label={`View image ${index + 1}`}
                      aria-current={index === activeImage}
                      className={`relative aspect-[4/3] w-20 shrink-0 overflow-hidden rounded-lg border-2 transition-colors ${
                        index === activeImage
                          ? "border-burgundy-700"
                          : "border-transparent opacity-70 hover:opacity-100"
                      }`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={src}
                        alt=""
                        className="size-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              ) : null}
            </div>

            {/* Title block */}
            <Reveal className="mt-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h1 className="display-heading text-3xl sm:text-4xl">
                    {pkg.name}
                  </h1>
                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
                    <span className="inline-flex items-center gap-1.5">
                      <Star className="size-4 fill-saffron-400 text-saffron-400" />
                      {Number(pkg.rating ?? 0) > 0
                        ? Number(pkg.rating).toFixed(1)
                        : "New"}
                      {Number(pkg.reviewCount ?? 0) > 0 ? (
                        <span className="text-ink-400">
                          ({pkg.reviewCount} reviews)
                        </span>
                      ) : null}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Users className="size-4" aria-hidden />
                      {pkg.minGuests}
                      {pkg.maxGuests ? `–${pkg.maxGuests}` : "+"} guests
                    </span>
                    {managerName ? (
                      <span className="inline-flex items-center gap-1.5">
                        <ShieldCheck className="size-4 text-herb-600" aria-hidden />
                        {managerName}
                      </span>
                    ) : null}
                  </div>
                </div>

                <div className="text-right">
                  <span className="block text-xs font-semibold uppercase tracking-wider text-ink-400">
                    Per person
                  </span>
                  <span className="font-display text-3xl font-semibold text-burgundy-700">
                    {formatCurrency(pkg.pricePerPerson)}
                  </span>
                </div>
              </div>

              <p className="prose-quiet mt-4">{pkg.description}</p>
            </Reveal>

            {/* Tabs: menu / good to know / reviews */}
            <Tabs defaultValue="menu" className="mt-8">
              <TabsList>
                <TabsTrigger value="menu">Menu</TabsTrigger>
                <TabsTrigger value="info">Good to know</TabsTrigger>
                <TabsTrigger value="reviews">Reviews</TabsTrigger>
              </TabsList>

              <TabsContent value="menu">
                {menuItems.length === 0 ? (
                  <EmptyState
                    title="Menu coming soon"
                    description="This caterer hasn't published the menu items yet."
                  />
                ) : (
                  <Stagger>
                    <ul className="grid gap-3 sm:grid-cols-2">
                      {menuItems.map((item, index) => (
                        <li
                          key={item.id ?? item._id ?? `${item.name}-${index}`}
                          className="flex items-start gap-3 rounded-xl border border-border bg-card p-4 shadow-soft"
                        >
                          <span className="mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-herb-50 text-herb-600">
                            <CheckCircle2 className="size-3.5" aria-hidden />
                          </span>
                          <span>
                            <span className="block font-semibold text-ink-900">
                              {item.name}
                            </span>
                            {item.description ? (
                              <span className="block text-sm text-muted-foreground">
                                {truncate(item.description, 120)}
                              </span>
                            ) : null}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </Stagger>
                )}
              </TabsContent>

              <TabsContent value="info">
                {infoList.length === 0 ? (
                  <EmptyState
                    title="No extra info"
                    description="The caterer hasn't added any additional details for this package."
                  />
                ) : (
                  <ul className="space-y-3">
                    {infoList.map((line, index) => (
                      <li
                        key={index}
                        className="flex items-start gap-3 rounded-xl border border-border bg-card p-4 text-sm text-ink-700 shadow-soft"
                      >
                        <Clock
                          className="mt-0.5 size-4 shrink-0 text-burgundy-700"
                          aria-hidden
                        />
                        {line}
                      </li>
                    ))}
                  </ul>
                )}
              </TabsContent>

              <TabsContent value="reviews">
                <PackageReviews packageId={pkg.id ?? pkg._id} />
              </TabsContent>
            </Tabs>
          </div>

          {/* --- Sticky booking card -------------------------------------- */}
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-xl border border-border bg-card p-5 shadow-lift">
              <div className="flex items-end justify-between border-b border-border pb-4">
                <span>
                  <span className="block text-xs font-semibold uppercase tracking-wider text-ink-400">
                    Starting from
                  </span>
                  <span className="font-display text-2xl font-semibold text-burgundy-700">
                    {formatCurrency(pkg.pricePerPerson)}
                  </span>
                </span>
                <span className="text-sm text-muted-foreground">per person</span>
              </div>

              <dl className="mt-4 space-y-2.5 text-sm">
                <div className="flex justify-between gap-3">
                  <dt className="text-muted-foreground">Minimum guests</dt>
                  <dd className="font-semibold text-ink-900">{pkg.minGuests}</dd>
                </div>
                {pkg.maxGuests ? (
                  <div className="flex justify-between gap-3">
                    <dt className="text-muted-foreground">Maximum guests</dt>
                    <dd className="font-semibold text-ink-900">{pkg.maxGuests}</dd>
                  </div>
                ) : null}
                <div className="flex justify-between gap-3">
                  <dt className="text-muted-foreground">Category</dt>
                  <dd className="font-semibold text-ink-900">
                    {categoryName ?? "General"}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-muted-foreground">Payment</dt>
                  <dd className="font-semibold text-ink-900">
                    After service completion
                  </dd>
                </div>
              </dl>

              <div className="mt-5">
                <BookingDialog pkg={pkg} />
              </div>

              <p className="mt-3 text-center text-xs text-muted-foreground">
                Estimated totals are indicative. The server calculates the
                final amount from the package price.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
