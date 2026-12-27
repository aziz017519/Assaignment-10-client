"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell, CheckCheck, Loader2 } from "lucide-react";
import Link from "next/link";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import { endpoints } from "@/lib/endpoints";
import { authClient } from "@/lib/auth-client";
import { dashboardPathFor } from "@/lib/roles";
import { unwrapList, type Notification } from "@/lib/types";
import { formatRelativeTime } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";

/**
 * Navbar bell — in-app notifications from the API with unread count,
 * a short list and "mark all as read".
 */
export function NotificationBell() {
  const queryClient = useQueryClient();
  const { data: session } = authClient.useSession();
  const homeHref = dashboardPathFor(
    (session?.user as { role?: string } | undefined)?.role,
  );

  const { data, isPending } = useQuery({
    queryKey: ["notifications"],
    // Wait until the session has loaded: the bell never fires a protected
    // request before better-auth knows who is signed in.
    enabled: Boolean(session?.user),
    queryFn: async () => {
      // `quiet`: a failed notifications fetch must NEVER trigger the global
      // 401 handler (which redirects to /login) — that produced a login loop
      // whenever the API rejected a token while the session was still valid.
      const payload = await api.get<unknown>(
        endpoints.notifications.list("?limit=12"),
        { quiet: true }
      );
      return unwrapList<Notification>(payload);
    },
    refetchInterval: 60_000,
    retry: 1,
  });

  const items = data?.items ?? [];
  const unread = items.filter((n) => !n.read).length;

  const markAllRead = async () => {
    try {
      await api.post(endpoints.notifications.markAllRead, undefined, {
        quiet: true,
        redirectOn403: false,
      });
      await queryClient.invalidateQueries({ queryKey: ["notifications"] });
      toast.success("Notifications marked as read");
    } catch {
      toast.error("Couldn't update notifications");
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          aria-label={`Notifications${unread ? ` (${unread} unread)` : ""}`}
          className="relative"
        >
          <Bell className="h-4.5 w-4.5" />
          {unread > 0 ? (
            <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-burgundy-700 px-1 text-[10px] font-bold text-white">
              {unread > 9 ? "9+" : unread}
            </span>
          ) : null}
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-80 p-0">
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <p className="font-display text-sm font-semibold text-ink-900">
            Notifications
          </p>
          {items.length > 0 ? (
            <button
              type="button"
              onClick={markAllRead}
              className="inline-flex items-center gap-1 text-xs font-semibold text-burgundy-700 hover:underline"
            >
              <CheckCheck className="h-3.5 w-3.5" /> Mark all read
            </button>
          ) : null}
        </div>

        <div className="max-h-80 overflow-y-auto">          {isPending ? (
            <div className="flex items-center justify-center gap-2 py-8 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" /> Loading…
            </div>
          ) : items.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-muted-foreground">
              You&apos;re all caught up 🎉
            </p>
          ) : (
            <ul>
              {items.map((n) => (
                <li
                  key={n.id}
                  className={`border-b border-border/70 px-4 py-3 last:border-0 ${
                    n.read ? "" : "bg-burgundy-50/60"
                  }`}
                >
                  <Link
                    href={n.link || homeHref}
                    className="block rounded-md"
                  >
                    <span className="flex items-start gap-2">
                      {!n.read ? (
                        <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-burgundy-600" />
                      ) : null}
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-semibold text-ink-900">
                          {n.title}
                        </span>
                        <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">
                          {n.message}
                        </span>
                        <span className="mt-1 block text-[11px] text-ink-400">
                          {formatRelativeTime(n.createdAt)}
                        </span>
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        <Link
          href="/dashboard/notifications"
          className="block border-t border-border px-4 py-2.5 text-center text-xs font-semibold text-burgundy-700 hover:bg-burgundy-50"
        >
          View all notifications
        </Link>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
