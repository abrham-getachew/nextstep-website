import Link from "next/link";
import type { Submission, SubmissionStatus } from "@/lib/server/store";
import { cn } from "@/lib/utils";

export type Filter = SubmissionStatus | "all";
export const FILTERS: { key: Filter; label: string }[] = [
  { key: "new", label: "New" },
  { key: "in-progress", label: "In progress" },
  { key: "done", label: "Done" },
  { key: "all", label: "All" },
];

export function parseFilter(v: string | undefined): Filter {
  return FILTERS.some((f) => f.key === v) ? (v as Filter) : "new";
}

export function applyFilter(items: Submission[], filter: Filter) {
  return filter === "all" ? items : items.filter((i) => i.status === filter);
}

export function StatusTabs({ base, items, active }: { base: string; items: Submission[]; active: Filter }) {
  return (
    <nav aria-label="Filter by status" className="mb-6 flex flex-wrap gap-2">
      {FILTERS.map((f) => {
        const n = f.key === "all" ? items.length : items.filter((i) => i.status === f.key).length;
        return (
          <Link
            key={f.key}
            href={`${base}?status=${f.key}`}
            aria-current={active === f.key ? "page" : undefined}
            className={cn(
              "rounded-full border px-4 py-2 text-sm font-medium transition-colors",
              active === f.key ? "border-navy-900 bg-navy-900 text-white dark:border-gold-400 dark:bg-gold-400 dark:text-navy-950" : "border-line bg-card text-muted hover:text-fg",
            )}
          >
            {f.label} <span className="ml-1 opacity-60 tabular-nums">{n}</span>
          </Link>
        );
      })}
    </nav>
  );
}
