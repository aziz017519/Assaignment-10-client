"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ExternalLink, X } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { ROLE_NAV, type NavItem } from "@/components/dashboard/nav";
import { CaterProMark } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Role } from "@/lib/roles";

function NavList({
  items,
  onNavigate,
  variant,
}: {
  items: NavItem[];
  onNavigate?: () => void;
  variant: "dark" | "light";
}) {
  const pathname = usePathname();

  return (
    <nav aria-label="Dashboard" className="flex flex-col gap-1">
      {items.map((item) => {
        // Index pages (e.g. /dashboard/customer) only match exactly so the
        // overview stays unhighlighted while viewing a child route.
        const isIndex = item.href.split("/").length <= 3;
        const active = isIndex
          ? item.href === pathname
          : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              "relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors",
              variant === "dark"
                ? active
                  ? "bg-cream-100/10 text-cream-50"
                  : "text-cream-100/70 hover:bg-cream-100/5 hover:text-cream-50"
                : active
                  ? "bg-burgundy-50 text-burgundy-700"
                  : "text-ink-700 hover:bg-cream-100 hover:text-ink-900",
            )}
          >
            {active && variant === "dark" ? (
              <span
                aria-hidden
                className="absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-saffron-400"
              />
            ) : null}
            <item.icon
              className={cn(
                "size-4.5 shrink-0",
                active && variant === "dark" ? "text-saffron-300" : "",
              )}
              aria-hidden
            />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

function Brand({ dark = false }: { dark?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5">
      <CaterProMark className="h-9 w-9" />
      <span
        className={cn(
          "font-display text-xl font-semibold tracking-tight",
          dark ? "text-cream-50" : "text-ink-900",
        )}
      >
        Cater<span className={dark ? "text-saffron-300" : "text-burgundy-700"}>Pro</span>
      </span>
    </Link>
  );
}

/** Fixed desktop sidebar (dark burgundy rail). */
export function Sidebar() {
  const { data } = authClient.useSession();
  const role = (data?.user?.role as Role | undefined) ?? "customer";

  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col bg-burgundy-900 lg:flex">
      <div className="flex h-16 items-center border-b border-cream-100/10 px-5 lg:h-[72px]">
        <Brand dark />
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-5">
        <NavList items={ROLE_NAV[role]} variant="dark" />
      </div>

      <div className="border-t border-cream-100/10 p-3">
        <Link
          href="/"
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-cream-100/70 transition-colors hover:bg-cream-100/5 hover:text-cream-50"
        >
          <ExternalLink className="size-4.5" aria-hidden />
          Back to website
        </Link>
      </div>
    </aside>
  );
}

/** Mobile drawer — rendered by the shell with its own open state. */
export function MobileSidebar({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { data } = authClient.useSession();
  const role = (data?.user?.role as Role | undefined) ?? "customer";

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      <button
        type="button"
        aria-label="Close menu"
        onClick={onClose}
        className="absolute inset-0 bg-ink-950/55 backdrop-blur-[2px]"
      />
      <div className="panel-in absolute inset-y-0 left-0 flex w-[17.5rem] max-w-[85vw] flex-col bg-burgundy-900">
        <div className="flex h-16 items-center justify-between border-b border-cream-100/10 px-5">
          <Brand dark />
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            aria-label="Close menu"
            className="text-cream-100/80 hover:bg-cream-100/10 hover:text-cream-50"
          >
            <X className="h-5 w-5" />
          </Button>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-5">
          <NavList items={ROLE_NAV[role]} variant="dark" onNavigate={onClose} />
        </div>

        <div className="border-t border-cream-100/10 p-3">
          <Link
            href="/"
            onClick={onClose}
            className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-cream-100/70 transition-colors hover:bg-cream-100/5 hover:text-cream-50"
          >
            <ExternalLink className="size-4.5" aria-hidden />
            Back to website
          </Link>
        </div>
      </div>
    </div>
  );
}
