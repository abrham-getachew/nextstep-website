import Link from "next/link";
import { ArrowRight, FileUser, Inbox, Mail, Settings, UsersRound, type LucideIcon } from "lucide-react";
import { getContent } from "@/lib/server/content";
import { countSubmissions, diagnose, listSubmissions, monthlyCounts } from "@/lib/server/store";
import { MonthlyChart } from "./monthly-chart";
import { AdminHeader, EmptyState, formatDate, StatusBadge } from "./ui";

export const metadata = { title: "Overview" };

function StatCard({ href, icon: Icon, label, value, note }: { href: string; icon: LucideIcon; label: string; value: number; note?: string }) {
  return (
    <Link
      href={href}
      className="group flex flex-col gap-3 rounded-3xl border border-line bg-card p-6 transition-[transform,border-color] duration-200 ease-out-strong hover:-translate-y-0.5 hover:border-gold-400"
    >
      <Icon className="size-5 text-gold-600" />
      <p className="font-display text-4xl font-semibold tabular-nums">{value}</p>
      <p className="text-sm text-muted">
        {label}
        {note && <span className="ml-1.5 rounded-full bg-gold-400 px-2 py-0.5 text-[11px] font-bold text-navy-950">{note}</span>}
      </p>
    </Link>
  );
}

export default async function AdminOverview() {
  const [counts, requests, content, health, requestMonths, applicationMonths] = await Promise.all([
    countSubmissions(),
    listSubmissions("request"),
    getContent(),
    diagnose(),
    monthlyCounts("request"),
    monthlyCounts("application"),
  ]);
  const latest = requests.slice(0, 5);

  return (
    <>
      <AdminHeader title="Overview" description="Requests, applications and website content at a glance." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard href="/admin/requests" icon={Inbox} label="Consultation requests" value={counts.request.total} note={counts.request.new ? `${counts.request.new} new` : undefined} />
        <StatCard href="/admin/applications" icon={FileUser} label="Job applications" value={counts.application.total} note={counts.application.new ? `${counts.application.new} new` : undefined} />
        <StatCard href="/admin/subscribers" icon={Mail} label="Newsletter subscribers" value={counts.subscriber.total} />
        <StatCard href="/admin/consultants" icon={UsersRound} label="Consultants & management" value={content.profiles.length} />
      </div>

      <div className="mt-10 grid gap-6 xl:grid-cols-2">
        <MonthlyChart data={requestMonths} title="Consultation requests per month" noun="request" />
        <MonthlyChart data={applicationMonths} title="Job applications per month" noun="application" />
      </div>

      <section className="mt-10">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold">Latest requests</h2>
          <Link href="/admin/requests" className="inline-flex items-center gap-1 text-sm font-semibold text-gold-700 dark:text-gold-300">
            All requests <ArrowRight className="size-4" />
          </Link>
        </div>
        {latest.length === 0 ? (
          <EmptyState>No consultation requests yet. They appear here as soon as someone sends the contact form.</EmptyState>
        ) : (
          <ul className="divide-y divide-line overflow-hidden rounded-3xl border border-line bg-card">
            {latest.map((r) => (
              <li key={r.id}>
                <Link href={`/admin/requests#${r.id}`} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-5 py-4 hover:bg-subtle">
                  <StatusBadge status={r.status} />
                  <span className="font-semibold">{String(r.data.fullName ?? "")}</span>
                  <span className="text-sm text-muted">{String(r.data.organization ?? "")}</span>
                  <span className="ml-auto text-xs text-muted tabular-nums">{formatDate(r.createdAt)}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-10 rounded-3xl border border-line bg-card p-6 text-sm">
        <h2 className="font-display text-lg font-semibold">Storage check</h2>
        <dl className="mt-3 grid gap-1.5 sm:grid-cols-[10rem_1fr]">
          <dt className="text-muted">Storage</dt>
          <dd className="font-medium">{health.mode === "postgres" ? "Database (Postgres)" : health.mode === "file" ? "Local files" : "Not connected"}</dd>
          <dt className="text-muted">Status</dt>
          <dd className={health.ok ? "font-medium text-emerald-700 dark:text-emerald-300" : "font-medium text-red-700 dark:text-red-300"}>{health.ok ? "Working" : `Error: ${health.error}`}</dd>
          <dt className="text-muted">Website content</dt>
          <dd className="font-medium">{health.contentSavedAt ? `Saved (${health.contentSavedAt})` : "Nothing saved yet (showing defaults)"}</dd>
          {health.contentShape && (
            <>
              <dt className="text-muted">Saved data</dt>
              <dd className="font-mono text-xs break-all">{health.contentShape}</dd>
            </>
          )}
          <dt className="text-muted">Consultants shown</dt>
          <dd className="font-medium">{content.profiles.map((p) => p.name).join(", ")}</dd>
        </dl>
      </section>

      <section className="mt-10 grid gap-4 sm:grid-cols-2">
        <Link href="/admin/settings" className="flex items-center gap-4 rounded-3xl border border-line bg-card p-6 hover:border-gold-400">
          <Settings className="size-5 text-gold-600" />
          <span>
            <span className="block font-semibold">Contact &amp; settings</span>
            <span className="text-sm text-muted">Phones, email, address, office hours, manager and social links</span>
          </span>
        </Link>
        <Link href="/admin/consultants/new" className="flex items-center gap-4 rounded-3xl border border-line bg-card p-6 hover:border-gold-400">
          <UsersRound className="size-5 text-gold-600" />
          <span>
            <span className="block font-semibold">Add a consultant</span>
            <span className="text-sm text-muted">Name, subject, photo, bio and stats</span>
          </span>
        </Link>
      </section>
    </>
  );
}
