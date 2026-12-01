"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { useRef, useState, type KeyboardEvent } from "react";
import { departments, getPosition, jdSections } from "@/lib/data";
import { EASE_OUT } from "@/lib/motion";
import { cn } from "@/lib/utils";

const example = getPosition("mathematics-education-consultant")!;

function preview(id: (typeof jdSections)[number]["id"]): string[] {
  switch (id) {
    case "job-title": return [example.title];
    case "department": return [departments[example.department].name];
    case "duty-station": return [example.dutyStation];
    case "reports-to": return [example.reportsTo];
    case "purpose": return [example.purpose];
    case "duties": return example.duties.slice(0, 4);
    case "subject-responsibilities": return example.subjectResponsibilities;
    case "qualifications": return example.qualifications;
    case "experience": return example.experience;
    case "technical": return example.technical.slice(0, 4);
    case "behavioral": return example.behavioral.slice(0, 4);
    case "kpis": return example.kpis;
    case "relationships": return [`Internal: ${example.relationships.internal.join(", ")}`, `External: ${example.relationships.external.join(", ")}`];
    case "accountability": return example.accountability.slice(0, 3);
  }
}

export function JdStandard() {
  const [active, setActive] = useState(0);
  const section = jdSections[active];
  const lines = preview(section.id);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  // Arrow-key navigation for the tablist (roving focus).
  const onKeyDown = (e: KeyboardEvent) => {
    const last = jdSections.length - 1;
    const map: Record<string, number> = {
      ArrowDown: active === last ? 0 : active + 1,
      ArrowRight: active === last ? 0 : active + 1,
      ArrowUp: active === 0 ? last : active - 1,
      ArrowLeft: active === 0 ? last : active - 1,
      Home: 0,
      End: last,
    };
    if (!(e.key in map)) return;
    e.preventDefault();
    setActive(map[e.key]);
    tabs.current[map[e.key]]?.focus();
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
      <ol className="grid grid-cols-2 gap-2" role="tablist" aria-label="Job description sections" onKeyDown={onKeyDown}>
        {jdSections.map((s, i) => (
          <li key={s.id}>
            <button
              type="button"
              role="tab"
              ref={(el) => {
                tabs.current[i] = el;
              }}
              id={`jd-tab-${s.id}`}
              aria-selected={i === active}
              aria-controls="jd-panel"
              tabIndex={i === active ? 0 : -1}
              onClick={() => setActive(i)}
              className={cn(
                "flex w-full items-center gap-3 rounded-lg border px-3 py-2.5 text-left text-sm transition-[transform,background-color,border-color,color] duration-150 ease-out-strong active:scale-[0.97]",
                i === active
                  ? "border-gold-400 bg-gold-50 font-semibold text-navy-950 dark:bg-gold-400/10 dark:text-gold-100"
                  : "border-line bg-card text-muted hover:border-navy-300 hover:text-fg",
              )}
            >
              <span
                className={cn(
                  "grid size-7 shrink-0 place-items-center rounded-full text-xs font-bold tabular-nums",
                  i === active ? "bg-navy-900 text-gold-300" : "bg-subtle",
                )}
              >
                {i + 1}
              </span>
              <span className="line-clamp-2">{s.label}</span>
            </button>
          </li>
        ))}
      </ol>

      <div className="relative overflow-hidden rounded-3xl bg-navy-900 p-6 text-white sm:p-10">
        <p className="text-xs font-semibold tracking-widest text-gold-300 uppercase">Live example · {example.title}</p>
        {/* Crossfade with a light blur: no waiting for the exit, so switching feels instant. */}
        <div className="relative mt-4 grid min-h-64">
          <AnimatePresence initial={false}>
          <motion.div
            key={section.id}
            id="jd-panel"
            role="tabpanel"
            aria-labelledby={`jd-tab-${section.id}`}
            initial={{ opacity: 0, filter: "blur(2px)" }}
            animate={{ opacity: 1, filter: "blur(0px)", transition: { duration: 0.18, ease: EASE_OUT } }}
            exit={{ opacity: 0, filter: "blur(2px)", transition: { duration: 0.12, ease: EASE_OUT } }}
            className="[grid-area:1/1]"
          >
            <h3 className="font-display text-3xl font-semibold">
              <span className="mr-2 text-gold-400">{String(active + 1).padStart(2, "0")}</span>
              {section.label}
            </h3>
            <ul className="mt-6 grid gap-3">
              {lines.map((l) => (
                <li key={l} className="flex gap-3 text-white/80">
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-gold-400" />
                  <span className="leading-relaxed">{l}</span>
                </li>
              ))}
            </ul>
          </motion.div>
          </AnimatePresence>
        </div>
        <Link
          href={`/careers/${example.slug}`}
          className="relative mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-gold-300 hover:text-gold-200"
        >
          Read the full job description <ArrowUpRight className="size-4" />
        </Link>
      </div>
    </div>
  );
}
