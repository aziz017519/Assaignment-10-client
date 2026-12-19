import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

/** Read-only 1–5 star display used in reviews, testimonials and dashboards. */
export function StarRating({
  rating,
  size = "size-4",
  className,
}: {
  rating: number;
  size?: string;
  className?: string;
}) {
  const rounded = Math.round(rating);
  return (
    <span
      className={cn("inline-flex items-center gap-0.5", className)}
      aria-label={`${rating} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((value) => (
        <Star
          key={value}
          aria-hidden
          className={cn(
            size,
            value <= rounded
              ? "fill-saffron-400 text-saffron-400"
              : "text-border",
          )}
        />
      ))}
    </span>
  );
}
