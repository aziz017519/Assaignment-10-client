import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize transition-colors",
  {
    variants: {
      variant: {
        default: "border-burgundy-200 bg-burgundy-50 text-burgundy-700",
        accent: "border-saffron-200 bg-saffron-50 text-saffron-700",
        success: "border-herb-200 bg-herb-50 text-herb-700",
        warning: "border-saffron-300 bg-saffron-50 text-saffron-800",
        destructive: "border-red-200 bg-red-50 text-red-700",
        info: "border-sky-200 bg-sky-50 text-sky-700",
        outline: "border-border bg-card text-ink-700",
        muted: "border-transparent bg-secondary text-muted-foreground",
      },
    },
    defaultVariants: { variant: "default" },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

/** Status pill used consistently across bookings, payments and events. */
const STATUS_VARIANT: Record<string, VariantProps<typeof badgeVariants>["variant"]> = {
  pending: "warning",
  awaiting_payment: "warning",
  requested: "warning",
  confirmed: "success",
  accepted: "success",
  preparation: "info",
  in_progress: "info",
  preparation_in_progress: "info",
  completed: "default",
  cancelled: "destructive",
  rejected: "destructive",
  failed: "destructive",
  refunded: "muted",
  successful: "success",
  paid: "success",
  unpaid: "warning",
  active: "success",
  inactive: "destructive",
  hidden: "muted",
  published: "success",
  draft: "muted",
  succeeded: "success",
  flagged: "destructive",
};

export function StatusBadge({
  status,
  className,
}: {
  status: string;
  className?: string;
}) {
  const key = status?.toLowerCase().replace(/\s+/g, "_");
  return (
    <Badge variant={STATUS_VARIANT[key] ?? "muted"} className={className}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden />
      {String(status ?? "unknown").replace(/_/g, " ")}
    </Badge>
  );
}
