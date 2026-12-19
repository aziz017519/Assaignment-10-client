"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X as XIcon, ChefHat, LogOut, LayoutDashboard, Loader2 } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import toast from "react-hot-toast";
import { authClient, clearTokenCache } from "@/lib/auth-client";
import { dashboardPathFor, roleLabel } from "@/lib/roles";
import { Button, buttonVariants } from "@/components/ui/button";
import { CaterProMark } from "@/components/icons";
import { NotificationBell } from "@/components/notifications/notification-bell";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

export const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/packages", label: "Catering Services" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
];

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { data: session, isPending } = authClient.useSession();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the mobile sheet whenever the route changes.
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const user = session?.user;
  const signedIn = Boolean(user);
  const dashboardHref = dashboardPathFor(user?.role);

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
    <header
      className={cn(
        "sticky top-0 z-40 w-full transition-all duration-300",
        scrolled
          ? "border-b border-border bg-cream-50/90 shadow-soft backdrop-blur-md"
          : "border-b border-transparent bg-cream-50/70 backdrop-blur-sm"
      )}
    >
      <div className="container-page flex h-16 items-center justify-between gap-4 lg:h-[72px]">
        <Link href="/" className="flex shrink-0 items-center gap-2.5">
          <CaterProMark className="h-9 w-9" />
          <span className="font-display text-xl font-semibold tracking-tight text-ink-900 sm:text-2xl">
            Cater<span className="text-burgundy-700">Pro</span>
          </span>
        </Link>

        {/* Desktop nav */}
        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((link) => {
            const active =
              link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "relative rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors",
                  active
                    ? "text-burgundy-700"
                    : "text-ink-700 hover:bg-cream-200 hover:text-ink-900"
                )}
              >
                {link.label}
                {active ? (
                  <span className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-accent" />
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          {user ? <NotificationBell /> : null}

          {/* Auth slot — skeleton while the session resolves to avoid a flash */}
          {isPending ? (
            <div className="hidden items-center gap-2 sm:flex" aria-hidden>
              <Loader2 className="h-4 w-4 animate-spin text-ink-400" />
            </div>
          ) : user ? (
            <div className="hidden sm:block">
              <ProfileMenu
                name={user.name}
                email={user.email}
                image={user.image}
                role={user.role}
                dashboardHref={dashboardHref}
                onSignOut={signOut}
              />
            </div>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link
                href="/login"
                className={buttonVariants({ variant: "ghost", size: "sm" })}
              >
                Login
              </Link>
              <Link
                href="/register"
                className={buttonVariants({ size: "sm" })}
              >
                Register
              </Link>
            </div>
          )}

          {/* Mobile trigger */}
          <Button
            variant="outline"
            size="icon"
            className="lg:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <XIcon className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {/* Mobile sheet */}
      <AnimatePresence>
        {open ? (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-border bg-card lg:hidden"
          >
            <nav
              aria-label="Mobile"
              className="container-page flex flex-col gap-1 py-4"
            >
              {NAV_LINKS.map((link) => {
                const active =
                  link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "rounded-lg px-3 py-2.5 text-base font-semibold transition-colors",
                      active
                        ? "bg-burgundy-50 text-burgundy-700"
                        : "text-ink-800 hover:bg-cream-100"
                    )}
                  >
                    {link.label}
                  </Link>
                );
              })}

              <div className="mt-3 border-t border-border pt-3">
                {signedIn ? (
                  <div className="flex flex-col gap-2">
                    <Link
                      href={dashboardHref}
                      onClick={() => setOpen(false)}
                      className={buttonVariants({ className: "w-full justify-start" })}
                    >
                      <LayoutDashboard className="h-4 w-4" /> Dashboard
                    </Link>
                    <Button
                      variant="outline"
                      className="w-full justify-start"
                      onClick={() => {
                        setOpen(false);
                        void signOut();
                      }}
                    >
                      <LogOut className="h-4 w-4" /> Log out
                    </Button>
                  </div>
                ) : (
                  <div className="flex flex-col gap-2">
                    <Link
                      href="/login"
                      onClick={() => setOpen(false)}
                      className={buttonVariants({ variant: "outline", className: "w-full" })}
                    >
                      Login
                    </Link>
                    <Link
                      href="/register"
                      onClick={() => setOpen(false)}
                      className={buttonVariants({ className: "w-full" })}
                    >
                      Register
                    </Link>
                  </div>
                )}
              </div>
            </nav>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}

function ProfileMenu({
  name,
  email,
  image,
  role,
  dashboardHref,
  onSignOut,
}: {
  name: string;
  email: string;
  image?: string | null;
  role?: string;
  dashboardHref: string;
  onSignOut: () => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label="Account menu"
          className="flex items-center gap-2 rounded-full border border-border bg-card p-1 pr-3 transition-shadow hover:shadow-soft"
        >
          <span className="relative h-8 w-8 overflow-hidden rounded-full bg-cream-200">
            {image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={image} alt="" className="h-full w-full object-cover" />
            ) : (
              <span className="flex h-full w-full items-center justify-center text-xs font-bold text-burgundy-700">
                {name?.charAt(0)?.toUpperCase() || <ChefHat className="h-4 w-4" />}
              </span>
            )}
          </span>
          <span className="hidden max-w-[9rem] truncate text-sm font-semibold text-ink-800 md:block">
            {name}
          </span>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <div className="flex items-center gap-3 px-3 py-2.5">
          <span className="relative h-9 w-9 overflow-hidden rounded-full bg-cream-200">
            {image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={image} alt="" className="h-full w-full object-cover" />
            ) : (
              <span className="flex h-full w-full items-center justify-center text-sm font-bold text-burgundy-700">
                {name?.charAt(0)?.toUpperCase()}
              </span>
            )}
          </span>
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold text-ink-900">
              {name}
            </span>
            <span className="block truncate text-xs text-muted-foreground">
              {email}
            </span>
            <span className="mt-0.5 inline-block rounded-full bg-burgundy-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-burgundy-700">
              {roleLabel(role)}
            </span>
          </span>
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => (window.location.href = dashboardHref)}>
          <LayoutDashboard className="h-4 w-4" /> Dashboard
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem destructive onSelect={onSignOut}>
          <LogOut className="h-4 w-4" /> Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
