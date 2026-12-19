import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export function Spinner({
  className,
  size = 16,
}: {
  className?: string;
  size?: number;
}) {
  return (
    <Loader2
      aria-hidden
      className={cn("animate-spin text-current", className)}
      width={size}
      height={size}
    />
  );
}

/** Full page / section loading indicator with an accessible label. */
export function LoadingBlock({
  label = "Loading…",
  className,
}: {
  label?: string;
  className?: string;
}) {
  return (
    <div
      role="status"
      className={cn(
        "flex flex-col items-center justify-center gap-3 rounded-xl border border-border bg-card py-16 text-muted-foreground",
        className
      )}
    >
      <Spinner size={26} className="text-burgundy-600" />
      <p className="text-sm font-medium">{label}</p>
      <span className="sr-only">{label}</span>
    </div>
  );
}
