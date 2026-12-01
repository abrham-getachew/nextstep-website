"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Briefcase, Clock, MapPin, Search } from "lucide-react";
import { useDeferredValue, useMemo, useState } from "react";
import { departments, positions, type DepartmentKey } from "@/lib/data";
import { EASE_OUT } from "@/lib/motion";
import { cn } from "@/lib/utils";

type Sort = "default" | "az" | "exp";

export function PositionsBrowser() {
  const [query, setQuery] = useState("");
  const [dept, setDept] = useState<DepartmentKey | "all">("all");
  const [sort, setSort] = useState<Sort>("default");
  // Animate the reorder on sort/filter (useful spatial info), not on every keystroke.
  const [animateLayout, setAnimateLayout] = useState(true);
  const q = useDeferredValue(query.trim().toLowerCase());

  const list = useMemo(() => {
    const filtered = positions.filter(
      (p) => (dept === "all" || p.department === dept) && (!q || p.title.toLowerCase().includes(q) || p.purpose.toLowerCase().includes(q)),
    );
    if (sort === "az") return [...filtered].sort((a, b) => a.title.localeCompare(b.title));
    if (sort === "exp") return [...filtered].sort((a, b) => a.minYears - b.minYears);
    return filtered;
  }, [q, dept, sort]);

  return (
    <div className="grid gap-8 lg:grid-cols-[17rem_1fr]">
      <aside className="flex flex-col gap-6 lg:sticky lg:top-28 lg:self-start">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted" />
          <label htmlFor="pos-search" className="sr-only">
            Search positions
          </label>
          <input
            id="pos-search"
            type="search"
            value={query}
            maxLength={60}
            onChange={(e) => {
              setAnimateLayout(false);
              setQuery(e.target.value);
            }}
            placeholder="Search roles…"
            className="h-12 w-full rounded-lg border border-line bg-card pr-4 pl-11 text-sm outline-none focus:border-gold-500 focus:ring-4 focus:ring-gold-400/20"
          />
        </div>
        <fieldset>
          <legend className="mb-2 text-xs font-bold tracking-widest text-muted uppercase">Department</legend>
          <div className="flex flex-wrap gap-2 lg:flex-col">
            {(["all", ...Object.keys(departments)] as const).map((k) => {
              const count = k === "all" ? positions.length : positions.filter((p) => p.department === k).length;
              const label = k === "all" ? "All departments" : departments[k as DepartmentKey].short;
              return (
                <button
                  key={k}
                  type="button"
                  aria-pressed={dept === k}
                  onClick={() => {
                    setAnimateLayout(true);
                    setDept(k as DepartmentKey | "all");
                  }}
                  className={cn(
                    "flex items-center justify-between gap-3 rounded-xl border px-4 py-2.5 text-left text-sm font-medium transition-[transform,background-color,border-color,color] duration-150 ease-out-strong active:scale-[0.97]",
                    dept === k ? "border-gold-400 bg-gold-50 text-navy-950 dark:bg-gold-400/10 dark:text-gold-100" : "border-line bg-card text-muted hover:text-fg",
                  )}
                >
                  {label}
                  <span className="rounded-full bg-subtle px-2 text-xs tabular-nums">{count}</span>
                </button>
              );
            })}
          </div>
        </fieldset>
        <div>
          <label htmlFor="pos-sort" className="mb-2 block text-xs font-bold tracking-widest text-muted uppercase">
            Sort by
          </label>
          <select
            id="pos-sort"
            value={sort}
            onChange={(e) => {
              setAnimateLayout(true);
              setSort(e.target.value as Sort);
            }}
            className="h-11 w-full rounded-xl border border-line bg-card px-3 text-sm outline-none focus:border-gold-500"
          >
            <option value="default">Department order</option>
            <option value="az">Title (A–Z)</option>
            <option value="exp">Experience required</option>
          </select>
        </div>
      </aside>

      <div>
        <p className="mb-4 text-sm text-muted" aria-live="polite">
          {list.length} {list.length === 1 ? "position" : "positions"}
        </p>
        <motion.ul layout={animateLayout} className="grid gap-3">
          <AnimatePresence mode="popLayout" initial={false}>
            {list.map((p) => {
              const Icon = p.icon;
              return (
                <motion.li
                  key={p.slug}
                  layout={animateLayout}
                  initial={animateLayout ? { opacity: 0, y: 8 } : false}
                  animate={{ opacity: 1, y: 0 }}
                  exit={animateLayout ? { opacity: 0, scale: 0.98, transition: { duration: 0.15, ease: EASE_OUT } } : { opacity: 0, transition: { duration: 0 } }}
                  transition={{ duration: 0.2, ease: EASE_OUT }}
                >
                  <Link
                    href={`/careers/${p.slug}`}
                    className="group flex flex-col gap-4 rounded-2xl border border-line bg-card p-5 transition-[transform,border-color,box-shadow] duration-200 ease-out-strong hover:border-gold-400 hover:shadow-lg hover:shadow-navy-950/5 active:scale-[0.99] sm:flex-row sm:items-center"
                  >
                    <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-subtle text-navy-700 transition group-hover:bg-navy-900 group-hover:text-gold-300 dark:text-gold-300">
                      <Icon className="size-5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold">{p.title}</h3>
                        {p.isReferenceExample && (
                          <span className="rounded-full bg-gold-400 px-2 py-0.5 text-[10px] font-bold tracking-wider text-navy-950 uppercase">
                            Reference JD
                          </span>
                        )}
                      </div>
                      <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
                        <span className="flex items-center gap-1">
                          <Briefcase className="size-3.5" /> {departments[p.department].short}
                        </span>
                        <span className="flex items-center gap-1">
                          <MapPin className="size-3.5" /> Addis Ababa
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="size-3.5" /> {p.minYears}+ yrs · {p.minDegree}
                        </span>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 text-sm font-semibold text-gold-600 dark:text-gold-300">
                      View role <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                    </span>
                  </Link>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </motion.ul>
        {list.length === 0 && (
          <div className="rounded-lg border border-dashed border-line p-12 text-center text-muted">No positions match your filters.</div>
        )}
      </div>
    </div>
  );
}
