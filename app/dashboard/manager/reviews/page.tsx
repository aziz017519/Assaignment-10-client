"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { MessageSquareHeart, Star, Trash2, Sparkles } from "lucide-react";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import { endpoints } from "@/lib/endpoints";
import { unwrapList, type Review } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { ConfirmDialog } from "@/components/ui/alert-dialog";
import { StarRating } from "@/components/reviews/star-rating";
import { cn } from "@/lib/utils";

type RatingFilter = "all" | "featured" | 1 | 2 | 3 | 4 | 5;

const FILTERS: { label: string; value: RatingFilter }[] = [
  { label: "All", value: "all" },
  { label: "Featured", value: "featured" },
  { label: "5★", value: 5 },
  { label: "4★", value: 4 },
  { label: "3★", value: 3 },
  { label: "2★", value: 2 },
  { label: "1★", value: 1 },
];

function reviewName(review: Review) {
  if (typeof review.customer === "object" && review.customer?.name) {
    return review.customer.name;
  }
  return review.customerName ?? "A customer";
}

function packageName(review: Review) {
  return review.packageName ?? review.packageTitle ?? "a package";
}

export default function ManagerReviewsPage() {
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<RatingFilter>("all");
  const [pendingDelete, setPendingDelete] = useState<Review | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["reviews", "manager"],
    queryFn: () =>
      api
        .get(endpoints.reviews.manager("?limit=100"))
        .then((res) => unwrapList<Review>(res)),
    retry: 1,
  });

  const items = data?.items ?? [];

  const toggleFeatured = useMutation({
    mutationFn: (review: Review) =>
      api.patch(endpoints.reviews.update(review.id), {
        featured: !review.featured,
      }),
    onSuccess: (_data, review) => {
      toast.success(
        review.featured
          ? "Removed from homepage testimonials"
          : "Featured as a homepage testimonial",
      );
      void queryClient.invalidateQueries({ queryKey: ["reviews"] });
    },
    onError: () => toast.error("Couldn't update this review"),
  });

  const removeReview = useMutation({
    mutationFn: (review: Review) => api.delete(endpoints.reviews.remove(review.id)),
    onSuccess: () => {
      toast.success("Review removed");
      setPendingDelete(null);
      void queryClient.invalidateQueries({ queryKey: ["reviews"] });
    },
    onError: () => toast.error("Couldn't remove this review"),
  });

  const visible = items.filter((review) => {
    if (filter === "all") return true;
    if (filter === "featured") return review.featured;
    return Math.round(review.rating) === filter;
  });

  const average =
    items.length > 0
      ? items.reduce((sum, review) => sum + (review.rating || 0), 0) / items.length
      : 0;
  const featuredCount = items.filter((review) => review.featured).length;
  const distribution = [5, 4, 3, 2, 1].map((stars) => ({
    stars,
    count: items.filter((review) => Math.round(review.rating) === stars).length,
  }));

  return (
    <div className="space-y-5">
      {/* Summary */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-xl border border-border bg-card p-5 shadow-soft">
          <span className="inline-flex size-9 items-center justify-center rounded-full bg-saffron-50 text-saffron-700">
            <Star className="size-4.5" aria-hidden />
          </span>
          <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-ink-400">
            Average rating
          </p>
          <p className="font-display text-2xl font-semibold text-ink-900">
            {isLoading ? "—" : average.toFixed(1)}
            <span className="ml-1.5 text-sm font-medium text-muted-foreground">
              of 5
            </span>
          </p>
        </div>

        <div className="rounded-xl border border-border bg-card p-5 shadow-soft">
          <span className="inline-flex size-9 items-center justify-center rounded-full bg-burgundy-50 text-burgundy-700">
            <MessageSquareHeart className="size-4.5" aria-hidden />
          </span>
          <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-ink-400">
            Reviews received
          </p>
          <p className="font-display text-2xl font-semibold text-ink-900">
            {isLoading ? "—" : items.length.toLocaleString()}
          </p>
        </div>

        <div className="rounded-xl border border-border bg-card p-5 shadow-soft">
          <span className="inline-flex size-9 items-center justify-center rounded-full bg-herb-50 text-herb-600">
            <Sparkles className="size-4.5" aria-hidden />
          </span>
          <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-ink-400">
            Homepage testimonials
          </p>
          <p className="font-display text-2xl font-semibold text-ink-900">
            {isLoading ? "—" : featuredCount.toLocaleString()}
          </p>
          <div className="mt-3 space-y-1.5">
            {distribution.map(({ stars, count }) => (
              <div key={stars} className="flex items-center gap-2">
                <span className="w-6 text-[11px] font-semibold text-ink-400">
                  {stars}★
                </span>
                <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-secondary">
                  <span
                    className="block h-full rounded-full bg-saffron-400 transition-all"
                    style={{
                      width: `${items.length ? (count / items.length) * 100 : 0}%`,
                    }}
                  />
                </span>
                <span className="w-6 text-right text-[11px] text-ink-400">
                  {count}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter reviews">
        {FILTERS.map((option) => (
          <button
            key={String(option.value)}
            type="button"
            onClick={() => setFilter(option.value)}
            aria-pressed={filter === option.value}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors",
              filter === option.value
                ? "border-burgundy-700 bg-burgundy-700 text-white"
                : "border-border bg-card text-ink-700 hover:border-burgundy-300",
            )}
          >
            {option.label}
          </button>
        ))}
      </div>

      {/* List */}
      {isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-28 w-full" />
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={MessageSquareHeart}
          title="No reviews yet"
          description="Once customers complete a booking they can leave a rating — it will show up here."
        />
      ) : visible.length === 0 ? (
        <EmptyState
          icon={Star}
          title="Nothing matches this filter"
          description="Try a different rating filter to see more reviews."
        />
      ) : (
        <ul className="space-y-3">
          {visible.map((review) => (
            <li
              key={review.id}
              className="rounded-xl border border-border bg-card p-5 shadow-soft"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold text-ink-900">
                      {reviewName(review)}
                    </p>
                    {review.featured ? (
                      <Badge variant="accent">
                        <Sparkles className="size-3" aria-hidden /> Testimonial
                      </Badge>
                    ) : null}
                  </div>
                  <p className="mt-0.5 text-sm text-muted-foreground">
                    on <span className="font-medium">{packageName(review)}</span>
                  </p>
                </div>
                <div className="text-right">
                  <StarRating rating={review.rating} />
                  <p className="mt-1 text-[11px] text-ink-400">
                    {formatDate(review.createdAt)}
                  </p>
                </div>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-ink-700">
                &ldquo;{review.comment}&rdquo;
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => toggleFeatured.mutate(review)}
                  disabled={toggleFeatured.isPending}
                >
                  <Sparkles className="mr-1.5 size-3.5" />
                  {review.featured ? "Unfeature" : "Feature on homepage"}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-red-600 hover:bg-red-50 hover:text-red-700"
                  onClick={() => setPendingDelete(review)}
                >
                  <Trash2 className="mr-1.5 size-3.5" />
                  Remove
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <ConfirmDialog
        open={pendingDelete !== null}
        onOpenChange={(open) => {
          if (!open) setPendingDelete(null);
        }}
        title="Remove this review?"
        description={`The review from ${
          pendingDelete ? reviewName(pendingDelete) : "this customer"
        } will be deleted permanently.`}
        confirmLabel="Remove review"
        destructive
        loading={removeReview.isPending}
        onConfirm={() => {
          if (pendingDelete) removeReview.mutate(pendingDelete);
        }}
      />
    </div>
  );
}
