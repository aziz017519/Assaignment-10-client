"use client";

import type { ReactNode } from "react";
import { AlertCircle, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/ui/empty-state";
import { Pagination } from "@/components/ui/pagination";

/**
 * Shared chrome for every admin list page: debounced search box, filter
 * controls and an optional action slot (e.g. the "Add manager" button).
 * The parent owns the search state and passes the debounced value down
 * to its query.
 */
export function ListToolbar({
  search,
  onSearchChange,
  searchPlaceholder = "Search…",
  searchLabel = "Search",
  children,
  actions,
}: {
  search: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder?: string;
  searchLabel?: string;
  /** Filter selects rendered next to the search box. */
  children?: ReactNode;
  /** Right-aligned action (primary button, export, …). */
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 shadow-soft lg:flex-row lg:items-center">
      <div className="relative lg:w-72 lg:shrink-0">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-400"
          aria-hidden
        />
        <Input
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder={searchPlaceholder}
          aria-label={searchLabel}
          className="pl-9"
        />
      </div>
      {children ? (
        <div className="flex flex-wrap items-center gap-2">{children}</div>
      ) : null}
      {actions ? <div className="lg:ml-auto">{actions}</div> : null}
    </div>
  );
}

/** Compact select used inside ListToolbar filters. */
export function FilterSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className="h-10 rounded-lg border border-input bg-card px-3 text-sm text-foreground shadow-soft transition-colors focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/25"
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}

/**
 * Footer for paginated lists: "Showing X–Y of Z" plus the shared
 * Pagination control. All filtering/pagination happens server-side —
 * the parent just forwards page changes into its query string.
 */
export function ListFooter({
  page,
  totalPages,
  total,
  limit,
  disabled,
  onPageChange,
  noun,
}: {
  page: number;
  totalPages: number;
  total: number;
  limit: number;
  disabled?: boolean;
  onPageChange: (page: number) => void;
  noun?: string;
}) {
  const from = total === 0 ? 0 : (page - 1) * limit + 1;
  const to = Math.min(page * limit, total);
  return (
    <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {total === 0
          ? "No results"
          : `Showing ${from.toLocaleString()}–${to.toLocaleString()} of ${total.toLocaleString()}${noun ? ` ${noun}` : ""}`}
      </p>
      <Pagination
        page={page}
        totalPages={totalPages}
        onPageChange={onPageChange}
        disabled={disabled}
      />
    </div>
  );
}

/** Error state with a "Try again" retry, shared by every admin query. */
export function QueryError({
  title = "We couldn't load this",
  description = "Something went wrong while talking to the server.",
  onRetry,
}: {
  title?: string;
  description?: string;
  onRetry: () => void;
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-4 shadow-soft">
      <EmptyState
        icon={AlertCircle}
        title={title}
        description={description}
        actionLabel="Try again"
        onAction={onRetry}
      />
    </div>
  );
}
