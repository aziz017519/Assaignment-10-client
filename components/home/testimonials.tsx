"use client";

import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, MessageSquareHeart, Star } from "lucide-react";
import { api } from "@/lib/api";
import { endpoints } from "@/lib/endpoints";
import { unwrapList } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { Reveal } from "@/components/motion";

interface Testimonial {
  id: string;
  rating: number;
  comment?: string;
  review?: string;
  customerName?: string;
  customer?: { name?: string } | string;
  packageName?: string;
  package?: { name?: string } | string;
}

function personName(item: Testimonial) {
  const customer = item.customer;
  if (customer && typeof customer === "object") return customer.name;
  if (typeof customer === "string") return customer;
  return item.customerName;
}

function packageName(item: Testimonial) {
  const pkg = item.package;
  if (pkg && typeof pkg === "object") return pkg.name;
  if (typeof pkg === "string") return pkg;
  return item.packageName;
}

export function Testimonials() {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["reviews", "home"],
    queryFn: () =>
      api
        .get(endpoints.reviews.featured(6))
        .then((res) => unwrapList<Testimonial>(res).items),
  });

  const testimonials = (data ?? []).slice(0, 3);

  return (
    <section className="section">
      <div className="container-page">
        <Reveal className="mb-12 text-center">
          <span className="eyebrow">Testimonials</span>
          <h2 className="display-heading mt-4">
            Loved by hosts across the country
          </h2>
        </Reveal>

        {isLoading ? (
          <div className="grid gap-6 md:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="rounded-xl border border-border bg-card p-6 shadow-soft"
              >
                <Skeleton className="h-4 w-24" />
                <Skeleton className="mt-4 h-4 w-full" />
                <Skeleton className="mt-2 h-4 w-full" />
                <Skeleton className="mt-2 h-4 w-2/3" />
                <Skeleton className="mt-6 h-10 w-40" />
              </div>
            ))}
          </div>
        ) : isError ? (
          <EmptyState
            icon={AlertTriangle}
            title="Couldn't load testimonials"
            description="The request to the server failed. Check your connection and try again."
            actionLabel="Try again"
            onAction={() => refetch()}
          />
        ) : testimonials.length === 0 ? (
          <EmptyState
            icon={MessageSquareHeart}
            title="No reviews yet"
            description="Be the first to review a package after your event."
          />
        ) : (
          <div className="grid gap-6 md:grid-cols-3">
            {testimonials.map((item) => (
              <figure
                key={item.id}
                className="flex h-full flex-col rounded-xl border border-border bg-card p-6 shadow-soft"
              >
                <div
                  className="flex gap-1 text-saffron-400"
                  aria-label={`${item.rating} out of 5 stars`}
                >
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`size-4 ${
                        i < item.rating ? "fill-current" : "text-border"
                      }`}
                    />
                  ))}
                </div>
                <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-ink-700">
                  “{item.comment ?? item.review}”
                </blockquote>
                <figcaption className="mt-6 flex items-center gap-3">
                  <span
                    aria-hidden
                    className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-burgundy-50 font-display text-sm font-semibold text-burgundy-700"
                  >
                    {(personName(item) ?? "G").charAt(0).toUpperCase()}
                  </span>
                  <span>
                    <span className="block text-sm font-semibold text-ink-900">
                      {personName(item) ?? "Guest"}
                    </span>
                    {packageName(item) && (
                      <span className="block text-xs text-muted-foreground">
                        {packageName(item)}
                      </span>
                    )}
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
