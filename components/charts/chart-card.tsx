"use client";

import type { ReactNode } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";

/** Card wrapper that standardises loading / empty states for every chart. */
export function ChartCard({
  title,
  subtitle,
  isLoading,
  isEmpty,
  emptyTitle = "No data yet",
  emptyDescription = "Charts appear once there is activity to show.",
  height = 280,
  children,
  className,
}: {
  title: string;
  subtitle?: string;
  isLoading?: boolean;
  isEmpty?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  height?: number;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`rounded-xl border border-border bg-card p-5 shadow-soft ${className ?? ""}`}
    >
      <div className="mb-4">
        <h2 className="font-display text-base font-semibold text-ink-900">
          {title}
        </h2>
        {subtitle ? (
          <p className="text-xs text-muted-foreground">{subtitle}</p>
        ) : null}
      </div>

      {isLoading ? (
        <Skeleton className="w-full" style={{ height }} />
      ) : isEmpty ? (
        <EmptyState
          title={emptyTitle}
          description={emptyDescription}
          className="border-0 bg-transparent py-8"
        />
      ) : (
        <div style={{ height }} className="w-full">
          {children}
        </div>
      )}
    </section>
  );
}

/** Shared tooltip styling for recharts. */
export const CHART_TOOLTIP = {
  contentStyle: {
    background: "#ffffff",
    border: "1px solid #eadfc9",
    borderRadius: "0.75rem",
    fontSize: "12px",
    boxShadow: "0 6px 20px -8px rgba(23,17,15,0.12)",
    color: "#241b18",
  },
  labelStyle: { color: "#83716a", fontWeight: 600 },
  itemStyle: { color: "#241b18" },
};

/** Brand palette for categorical series. */
export const CHART_COLORS = [
  "#751a36", // burgundy-700
  "#f9a831", // saffron-400
  "#4f8d5b", // herb-500
  "#1f5f8b", // info
  "#c85d7c", // burgundy-400
  "#ad3a5d", // burgundy-500
];
