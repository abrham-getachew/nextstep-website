"use client";

import { useEffect, useState } from "react";
import { jdSections } from "@/lib/data";
import { cn } from "@/lib/utils";

/** Scroll-spy table of contents for the 14 job-description sections. */
export function JdToc() {
  const [active, setActive] = useState<string>(jdSections[0].id);

  useEffect(() => {
    const els = jdSections.map((s) => document.getElementById(s.id)).filter((el): el is HTMLElement => !!el);
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-20% 0px -65% 0px" },
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const progress = ((jdSections.findIndex((s) => s.id === active) + 1) / jdSections.length) * 100;

  return (
    <nav aria-label="Job description sections" className="rounded-xl border border-line bg-card p-5">
      <div className="mb-4 flex items-center justify-between text-xs font-bold tracking-widest text-muted uppercase">
        <span>On this page</span>
        <span className="tabular-nums">{Math.round(progress)}%</span>
      </div>
      <div className="mb-4 h-1 overflow-hidden rounded-full bg-subtle">
        {/* scaleX instead of width: compositor-only, no layout per frame. */}
        <div
          className="h-full origin-left rounded-full bg-gold-400 transition-transform duration-200 ease-out-strong"
          style={{ transform: `scaleX(${progress / 100})` }}
        />
      </div>
      <ol className="grid gap-0.5">
        {jdSections.map((s, i) => (
          <li key={s.id}>
            <a
              href={`#${s.id}`}
              aria-current={active === s.id ? "location" : undefined}
              className={cn(
                "flex gap-2.5 rounded-lg px-2.5 py-1.5 text-sm transition",
                active === s.id ? "bg-subtle font-semibold text-fg" : "text-muted hover:text-fg",
              )}
            >
              <span className={cn("w-5 shrink-0 text-right text-xs tabular-nums", active === s.id && "text-gold-600")}>{i + 1}</span>
              {s.label}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex h-11 items-center gap-2 rounded-full border border-line bg-card px-5 text-sm font-semibold transition-[transform,border-color] duration-150 ease-out-strong hover:border-gold-400 active:scale-[0.97]"
    >
      Print / Save PDF
    </button>
  );
}
