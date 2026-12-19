"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { ChefHat, ExternalLink, LayoutDashboard, LogOut, Menu, X as XIcon } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import toast from "react-hot-toast";
import { authClient, clearTokenCache } from "@/lib/auth-client";
import { dashboardPathFor, roleLabel, type Role } from "@/lib/roles";
import { titleForPath } from "@/components/dashboard/nav";
import { MobileSidebar, Sidebar } from "@/components/dashboard/sidebar";
import { NotificationBell } from "@/components/notifications/notification-bell";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

/**
 * Shared dashboard chrome: fixed sidebar on desktop, drawer on mobile,
 * sticky header with the page title, notification bell and account menu.
 * RoleGuard (in the layout) has already verified a session exists.
 */
export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { data: session } = authClient.useSession();

  const user = session?.user;
  const role = (user?.role as Role | undefined) ?? "customer";
  const title = titleForPath(role, pathname);

  // Close the drawer on navigation.
  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = drawerOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [drawerOpen]);

  const signOut = async () => {
    try {
      await authClient.signOut();
      clearTokenCache();
      toast.success("Signed out. See you soon!");
      window.location.href = "/";
    } catch {
      toast.error("Couldn't sign out. Please try again.");
    }
  };

  return (
    <div className="min-h-screen bg-cream-50">
      <Sidebar />
      <MobileSidebar open={drawerOpen} onClose={() => setDrawerOpen(false)} />

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 border-b border-border bg-cream-50/90 backdrop-blur-md">
          <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:h-[72px] lg:px-8">
            <Button
              variant="outline"
              size="icon"
              className="lg:hidden"
              aria-label={drawerOpen ? "Close menu" : "Open menu"}
              aria-expanded={drawerOpen}
              onClick={() => setDrawerOpen((v) => !v)}
            >
              {drawerOpen ? (
                <XIcon className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </Button>

            <div className="min-w-0 flex-1">
              <p className="truncate font-display text-lg font-semibold text-ink-900 sm:text-xl">
                {title}
              </p>
              {user ? (
                <p className="hidden truncate text-xs text-muted-foreground sm:block">
                  Welcome back, {user.name.split(" ")[0]} · {roleLabel(role)}
                </p>
              ) : null}
            </div>

            <NotificationBell />

            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    aria-label="Account menu"
                    className="flex items-center gap-2 rounded-full border border-border bg-card p-1 pr-3 transition-shadow hover:shadow-soft"
                  >
                    <span className="relative h-8 w-8 overflow-hidden rounded-full bg-cream-200">
                      {user.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={user.image}
                          alt=""
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <span className="flex h-full w-full items-center justify-center text-xs font-bold text-burgundy-700">
                          {user.name?.charAt(0)?.toUpperCase() || (
                            <ChefHat className="h-4 w-4" />
                          )}
                        </span>
                      )}
                    </span>
                    <span className="hidden max-w-[8rem] truncate text-sm font-semibold text-ink-800 md:block">
                      {user.name}
                    </span>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-60">
                  <div className="flex items-center gap-3 px-3 py-2.5">
                    <span className="relative h-9 w-9 overflow-hidden rounded-full bg-cream-200">
                      {user.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={user.image}
                          alt=""
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <span className="flex h-full w-full items-center justify-center text-sm font-bold text-burgundy-700">
                          {user.name?.charAt(0)?.toUpperCase()}
                        </span>
                      )}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold text-ink-900">
                        {user.name}
                      </span>
                      <span className="block truncate text-xs text-muted-foreground">
                        {user.email}
                      </span>
                      <span className="mt-0.5 inline-block rounded-full bg-burgundy-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-burgundy-700">
                        {roleLabel(role)}
                      </span>
                    </span>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onSelect={() => {
                      window.location.href = dashboardPathFor(role);
                    }}
                  >
                    <LayoutDashboard className="h-4 w-4" /> Dashboard
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onSelect={() => {
                      window.location.href = "/";
                    }}
                  >
                    <ExternalLink className="h-4 w-4" /> View website
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem destructive onSelect={signOut}>
                    <LogOut className="h-4 w-4" /> Log out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : null}
          </div>
        </header>

        <main id="main-content" tabIndex={-1} className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={pathname}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
