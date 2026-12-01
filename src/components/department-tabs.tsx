"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { useEffect, useState } from "react";
import { departments, leadership, services, subjectCategories, subjects, type DepartmentKey } from "@/lib/data";
import { EASE_OUT, stagger } from "@/lib/motion";
import { cn, slugify } from "@/lib/utils";

const keys = Object.keys(departments) as DepartmentKey[];

export function DepartmentTabs() {
  const [active, setActive] = useState<DepartmentKey>("management");

  // Support deep links like /departments#academic
  useEffect(() => {
    const sync = () => {
      const hash = window.location.hash.slice(1) as DepartmentKey;
      if (keys.includes(hash)) setActive(hash);
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  const select = (k: DepartmentKey) => {
    setActive(k);
    history.replaceState(null, "", `#${k}`);
  };

  const dept = departments[active];

  return (
    <div>
      <div role="tablist" aria-label="Departments" className="flex gap-2 overflow-x-auto rounded-full border border-line bg-card p-1.5 sm:inline-flex">
        {keys.map((k) => {
          const d = departments[k];
          return (
            <button
              key={k}
              id={`tab-${k}`}
              role="tab"
              type="button"
              aria-selected={active === k}
              aria-controls={`panel-${k}`}
              onClick={() => select(k)}
              className={cn(
                "relative shrink-0 rounded-full px-5 py-2.5 text-sm font-semibold transition-[transform,color] duration-150 ease-out-strong active:scale-[0.97]",
                active === k ? "text-white dark:text-navy-950" : "text-muted hover:text-fg",
              )}
            >
              {active === k && (
                <motion.span
                  layoutId="dept-tab"
                  className="absolute inset-0 rounded-full bg-navy-900 dark:bg-gold-400"
                  transition={{ type: "spring", duration: 0.35, bounce: 0 }}
                />
              )}
              <span className="relative">
                {d.letter}. {d.short}
              </span>
            </button>
          );
        })}
      </div>

      {/* Frequent action: quick enter, quicker opacity-only exit. */}
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={active}
          id={`panel-${active}`}
          role="tabpanel"
          aria-labelledby={`tab-${active}`}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0, transition: { duration: 0.2, ease: EASE_OUT } }}
          exit={{ opacity: 0, transition: { duration: 0.12, ease: EASE_OUT } }}
          className="mt-10"
        >
          <div className="max-w-3xl">
            <h2 className="font-display text-3xl font-semibold sm:text-4xl">{dept.name}</h2>
            <p className="mt-3 text-lg text-muted">{dept.summary}</p>
          </div>

          {active === "management" && (
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {leadership.map((r, i) => {
                const Icon = r.icon;
                return (
                  <motion.div key={r.title} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2, ease: EASE_OUT, delay: stagger(i) }}>
                    <Link
                      href={`/careers/${slugify(r.title)}`}
                      className="group flex h-full flex-col gap-3 rounded-2xl border border-line bg-card p-6 transition-[transform,border-color,box-shadow] duration-200 ease-out-strong hover:-translate-y-1 hover:border-gold-400 hover:shadow-lg hover:shadow-navy-950/5"
                    >
                      <div className="flex items-center justify-between">
                        <Icon className="size-6 text-gold-600" />
                        <ArrowUpRight className="size-4 text-muted transition group-hover:text-gold-600" />
                      </div>
                      <h3 className="font-semibold">{r.title}</h3>
                      <p className="line-clamp-3 text-sm text-muted">{r.purpose}</p>
                    </Link>
                  </motion.div>
                );
              })}
            </div>
          )}

          {active === "academic" && (
            <div className="mt-10 grid gap-8">
              {subjectCategories.map((cat) => (
                <div key={cat}>
                  <h3 className="text-sm font-bold tracking-widest text-gold-600 uppercase">{cat}</h3>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {subjects
                      .filter((s) => s.category === cat)
                      .map((s) => {
                        const Icon = s.icon;
                        return (
                          <Link
                            key={s.slug}
                            href={`/careers/${s.slug}`}
                            className="group flex items-center gap-4 rounded-xl border border-line bg-card p-4 transition-[border-color,box-shadow] duration-200 hover:border-gold-400 hover:shadow-md hover:shadow-navy-950/5"
                          >
                            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-subtle text-navy-700 group-hover:bg-gold-400 group-hover:text-navy-950 dark:text-gold-300">
                              <Icon className="size-5" />
                            </span>
                            <span className="min-w-0">
                              <span className="block truncate font-semibold">{s.name}</span>
                              <span className="block truncate text-xs text-muted">{s.position}</span>
                            </span>
                            <span className="ml-auto text-xs font-bold text-muted tabular-nums">#{s.no}</span>
                          </Link>
                        );
                      })}
                  </div>
                </div>
              ))}
            </div>
          )}

          {active === "professional" && (
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {services.map((s, i) => {
                const Icon = s.icon;
                return (
                  <motion.div key={s.slug} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2, ease: EASE_OUT, delay: stagger(i) }}>
                    <Link
                      href={`/services#${s.slug}`}
                      className="group flex h-full flex-col gap-3 rounded-2xl border border-line bg-card p-6 transition-[transform,border-color,box-shadow] duration-200 ease-out-strong hover:-translate-y-1 hover:border-gold-400 hover:shadow-lg hover:shadow-navy-950/5"
                    >
                      <Icon className="size-6 text-gold-600" />
                      <h3 className="font-semibold capitalize">{s.name}</h3>
                      <p className="text-sm text-muted">{s.summary}</p>
                      <span className="mt-auto text-xs font-semibold text-muted">Led by: {s.role}</span>
                    </Link>
                  </motion.div>
                );
              })}
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
