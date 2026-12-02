"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { BriefcaseBusiness, ExternalLink, FileUser, Inbox, LayoutDashboard, LogOut, Mail, Menu, Settings, Star, UsersRound, X, type LucideIcon } from "lucide-react";
import { LogoMark } from "@/components/logo";
import { cn } from "@/lib/utils";
import { logoutAction } from "../actions";

type Item = { href: string; label: string; icon: LucideIcon; badge?: keyof Badges };
type Badges = { requests: number; applications: number };

const items: Item[] = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/requests", label: "Consultation requests", icon: Inbox, badge: "requests" },
  { href: "/admin/applications", label: "Job applications", icon: FileUser, badge: "applications" },
  { href: "/admin/jobs", label: "Job vacancies", icon: BriefcaseBusiness },
  { href: "/admin/consultants", label: "Consultants & management", icon: UsersRound },
  { href: "/admin/reviews", label: "Clients & reviews", icon: Star },
  { href: "/admin/subscribers", label: "Subscribers", icon: Mail },
  { href: "/admin/settings", label: "Contact & settings", icon: Settings },
];

export function AdminNav({ user, badges }: { user: string; badges: Badges }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);

  const isActive = (href: string) => (href === "/admin" ? path === "/admin" : path.startsWith(href));

  return (
    <>
      {/* Mobile top bar */}
      <div className="sticky top-0 z-40 flex items-center justify-between border-b border-line bg-card px-4 py-3 lg:hidden">
        <Link href="/admin" className="flex items-center gap-2 font-display font-semibold">
          <LogoMark className="size-8" /> Admin
        </Link>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="admin-nav"
          className="grid size-10 place-items-center rounded-full border border-line"
          aria-label={open ? "Close menu" : "Open menu"}
        >
          {open ? <X className="size-4" /> : <Menu className="size-4" />}
        </button>
      </div>

      <aside
        id="admin-nav"
        className={cn(
          "z-30 flex-col border-r border-line bg-card lg:sticky lg:top-0 lg:flex lg:h-dvh",
          open ? "fixed inset-x-0 top-[65px] bottom-0 flex overflow-y-auto" : "hidden",
        )}
      >
        <Link href="/admin" className="hidden items-center gap-3 px-6 pt-7 pb-6 lg:flex">
          <LogoMark className="size-10" />
          <span>
            <span className="block font-display text-lg leading-tight font-semibold">
              Next<span className="text-gold-600">Step</span>
            </span>
            <span className="text-xs text-muted">Website admin</span>
          </span>
        </Link>
        <nav aria-label="Admin" className="grid gap-1 px-3 py-4 lg:py-0">
          {items.map(({ href, label, icon: Icon, badge }) => {
            const count = badge ? badges[badge] : 0;
            return (
              <Link
                key={href}
                href={href}
                aria-current={isActive(href) ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                  isActive(href) ? "bg-navy-900 text-white dark:bg-gold-400 dark:text-navy-950" : "text-muted hover:bg-subtle hover:text-fg",
                )}
              >
                <Icon className="size-4 shrink-0" />
                <span className="flex-1">{label}</span>
                {count > 0 && (
                  <span className="rounded-full bg-gold-400 px-2 py-0.5 text-[11px] font-bold text-navy-950 tabular-nums" aria-label={`${count} new`}>
                    {count}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto grid gap-1 border-t border-line px-3 py-4">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted hover:bg-subtle hover:text-fg"
          >
            <ExternalLink className="size-4" /> View website
          </a>
          <form action={logoutAction}>
            <button type="submit" className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted hover:bg-subtle hover:text-fg">
              <LogOut className="size-4" /> Sign out <span className="ml-auto truncate text-xs">{user}</span>
            </button>
          </form>
        </div>
      </aside>
    </>
  );
}
