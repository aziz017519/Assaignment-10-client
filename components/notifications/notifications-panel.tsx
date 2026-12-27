"use client";

import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell, CheckCheck } from "lucide-react";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import { endpoints } from "@/lib/endpoints";
import { unwrapList, type Notification } from "@/lib/types";
import { cn, formatRelativeTime } from "@/lib/utils";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

function NotificationRow({ item }: { item: Notification }) {
  const queryClient = useQueryClient();

  const markRead = useMutation({
    mutationFn: () =>
      item.read
        ? Promise.resolve()
        : api.post(endpoints.notifications.markRead(item.id), undefined, {
            quiet: true,
            redirectOn403: false,
          }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["notifications"] }),
  });

  const handleOpen = () => {
    if (!item.read) markRead.mutate();
  };

  const body = (
    <span
      className={cn(
        "flex items-start gap-3 rounded-xl border border-border p-4 transition-colors",
        item.read ? "bg-card" : "border-burgundy-100 bg-burgundy-50/50",
      )}
    >
      <span
        aria-hidden
        className={cn(
          "mt-1.5 size-2 shrink-0 rounded-full",
          item.read ? "bg-border" : "bg-burgundy-600",
        )}
      />
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold text-ink-900">
          {item.title}
        </span>
        <span className="mt-0.5 block text-sm leading-relaxed text-muted-foreground">
          {item.message}
        </span>
        <span className="mt-1.5 block text-[11px] text-ink-400">
          {formatRelativeTime(item.createdAt)}
        </span>
      </span>
    </span>
  );

  if (item.link) {
    return (
      <Link href={item.link} onClick={handleOpen} className="block">
        {body}
      </Link>
    );
  }

  return (
    <button type="button" onClick={handleOpen} className="block w-full text-left">
      {body}
    </button>
  );
}

/**
 * Full notifications inbox shared by every role's dashboard
 * (/dashboard/notifications). Polls once a minute like the navbar bell.
 */
export function NotificationsPanel() {
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["notifications"],
    // `quiet`: a 401 here renders the empty state instead of bouncing the
    // whole app to /login (and potentially looping).
    queryFn: () =>
      api
        .get(endpoints.notifications.list("?limit=50"), { quiet: true })
        .then((res) => unwrapList<Notification>(res)),
    refetchInterval: 60_000,
    retry: 1,
  });

  const items = data?.items ?? [];
  const unread = items.filter((item) => !item.read).length;

  const markAll = useMutation({
    mutationFn: () =>
      api.post(endpoints.notifications.markAllRead, undefined, {
        redirectOn403: false,
      }),
    onSuccess: () => {
      toast.success("All notifications marked as read");
      void queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
    onError: () => toast.error("Couldn't update notifications"),
  });

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {isLoading
            ? "Loading notifications…"
            : unread > 0
              ? `${unread} unread of ${items.length}`
              : `${items.length} notification${items.length === 1 ? "" : "s"}`}
        </p>
        {unread > 0 ? (
          <Button
            variant="outline"
            size="sm"
            onClick={() => markAll.mutate()}
            disabled={markAll.isPending}
          >
            <CheckCheck className="mr-1.5 size-3.5" />
            Mark all read
          </Button>
        ) : null}
      </div>

      {isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="You're all caught up"
          description="Booking updates, payment reminders and caterer replies will appear here."
        />
      ) : (
        <ul className="space-y-3">
          {items.map((item) => (
            <li key={item.id}>
              <NotificationRow item={item} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
