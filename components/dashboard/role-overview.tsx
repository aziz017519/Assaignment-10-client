"use client";

import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { ArrowRight } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { roleLabel, type Role } from "@/lib/roles";
import { Stagger, Reveal } from "@/components/motion";

interface QuickAction {
  href: string;
  label: string;
  description: string;
  icon: LucideIcon;
}

/**
 * Shared landing content for a role's overview page: welcome hero plus
 * quick-action tiles. Role pages supply their own actions.
 */
export function RoleOverview({
  role,
  headline,
  description,
  actions,
  children,
}: {
  role: Role;
  headline: string;
  description: string;
  actions: QuickAction[];
  children?: React.ReactNode;
}) {
  const { data } = authClient.useSession();
  const firstName = data?.user?.name?.split(" ")[0] ?? "there";

  return (
    <div className="space-y-6">
      <Reveal>
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-burgundy-700 via-burgundy-800 to-burgundy-900 p-6 shadow-lift sm:p-8">
          <div
            aria-hidden
            className="pointer-events-none absolute -right-12 -top-12 size-44 rounded-full bg-saffron-400/25 blur-2xl"
          />
          <div className="relative max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-cream-100/25 bg-cream-100/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-saffron-200">
              {roleLabel(role)}
            </span>
            <h1 className="mt-4 font-display text-2xl font-semibold text-cream-50 sm:text-3xl">
              {headline}, {firstName}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-cream-100/85 sm:text-base">
              {description}
            </p>
          </div>
        </div>
      </Reveal>

      <Stagger>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {actions.map((action) => (
            <Link
              key={action.href}
              href={action.href}
              className="group flex h-full flex-col rounded-xl border border-border bg-card p-5 shadow-soft transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lift"
            >
              <span className="inline-flex size-10 items-center justify-center rounded-full bg-burgundy-50 text-burgundy-700">
                <action.icon className="size-5" aria-hidden />
              </span>
              <span className="mt-3 font-display text-base font-semibold text-ink-900">
                {action.label}
              </span>
              <span className="mt-1 flex-1 text-sm leading-relaxed text-muted-foreground">
                {action.description}
              </span>
              <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-burgundy-700">
                Open
                <ArrowRight
                  className="size-4 transition-transform group-hover:translate-x-1"
                  aria-hidden
                />
              </span>
            </Link>
          ))}
        </div>
      </Stagger>

      {children}
    </div>
  );
}
