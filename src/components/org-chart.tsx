"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, X } from "lucide-react";
import { useState } from "react";
import { leadership } from "@/lib/data";
import { MD_SLUG, type ManagerInfo } from "@/lib/content";
import { EASE_OUT } from "@/lib/motion";
import { cn, slugify } from "@/lib/utils";

const [md, dgm, ad, epm, qa, rd, fa] = leadership;
const tiers = [[md], [dgm, ad, fa], [epm, qa, rd]];

export function OrgChart({ manager: managerContact }: { manager: ManagerInfo }) {
  const [selected, setSelected] = useState<string | null>(ad.title);
  const role = leadership.find((r) => r.title === selected);

  return (
    <div className="grid gap-8 lg:grid-cols-[1.3fr_1fr]">
      <div className="flex flex-col items-center gap-6 rounded-3xl border border-line bg-card p-6 sm:p-10">
        {tiers.map((tier, t) => (
          <div key={t} className="flex w-full flex-col items-center gap-6">
            {t > 0 && <div className="h-6 w-px bg-line" />}
            <div className={cn("grid w-full gap-3", tier.length === 1 ? "max-w-xs grid-cols-1" : "grid-cols-1 sm:grid-cols-3")}>
              {tier.map((r) => {
                const Icon = r.icon;
                const active = r.title === selected;
                return (
                  <button
                    key={r.title}
                    type="button"
                    onClick={() => setSelected(active ? null : r.title)}
                    aria-pressed={active}
                    className={cn(
                      "flex flex-col items-center gap-2 rounded-lg border p-4 text-center transition-[transform,background-color,border-color,color,box-shadow] duration-150 ease-out-strong hover:-translate-y-0.5 hover:shadow-md active:scale-[0.97]",
                      active
                        ? "border-gold-400 bg-navy-900 text-white"
                        : "border-line bg-bg hover:border-navy-300",
                    )}
                  >
                    <span
                      className={cn(
                        "grid size-10 place-items-center rounded-xl",
                        active ? "bg-gold-400 text-navy-950" : "bg-subtle text-navy-700 dark:text-gold-300",
                      )}
                    >
                      <Icon className="size-5" />
                    </span>
                    <span className="text-sm leading-snug font-semibold">{r.title}</span>
                    <span className={cn("text-xs", active ? "text-white/60" : "text-muted")}>Reports to {r.reportsTo}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
        <p className="text-xs text-muted">Click a role to see its purpose and responsibilities.</p>
      </div>

      <div className="lg:sticky lg:top-28 lg:self-start">
        {/* Crossfade (no mode="wait"): the new role appears while the old one fades. */}
        <div className="grid">
        <AnimatePresence initial={false}>
          {role ? (
            <motion.article
              key={role.title}
              initial={{ opacity: 0, filter: "blur(2px)" }}
              animate={{ opacity: 1, filter: "blur(0px)", transition: { duration: 0.18, ease: EASE_OUT } }}
              exit={{ opacity: 0, filter: "blur(2px)", transition: { duration: 0.12, ease: EASE_OUT } }}
              className="relative [grid-area:1/1] rounded-3xl border border-line bg-card p-8"
            >
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="absolute top-4 right-4 grid size-8 place-items-center rounded-full hover:bg-subtle"
                aria-label="Close details"
              >
                <X className="size-4" />
              </button>
              <p className="text-xs font-bold tracking-widest text-gold-600 uppercase">Leadership role</p>
              <h3 className="mt-2 pr-8 font-display text-2xl font-semibold">{role.title}</h3>
              {slugify(role.title) === MD_SLUG && managerContact.name && (
                <div className="mt-4 rounded-xl bg-subtle p-4 text-sm">
                  <p className="font-semibold">{managerContact.name}</p>
                  {managerContact.phones.map((p) => (
                    <a key={p.tel} href={`tel:${p.tel}`} className="block tabular-nums hover:underline">
                      {p.display}
                    </a>
                  ))}
                  <a href={`mailto:${managerContact.email}`} className="block break-all hover:underline">
                    {managerContact.email}
                  </a>
                </div>
              )}
              <p className="mt-4 leading-relaxed text-muted">{role.purpose}</p>
              <h4 className="mt-6 text-sm font-semibold">Key responsibilities</h4>
              <ul className="mt-3 grid gap-2 text-sm">
                {role.duties.map((d) => (
                  <li key={d} className="flex gap-2.5">
                    <span className="mt-2 size-1.5 shrink-0 rounded-full bg-gold-500" />
                    {d}
                  </li>
                ))}
              </ul>
              <Link
                href={`/careers/${slugify(role.title)}`}
                className="mt-6 inline-flex items-center gap-1 text-sm font-semibold text-gold-600 hover:underline dark:text-gold-300"
              >
                Full job description <ArrowUpRight className="size-4" />
              </Link>
            </motion.article>
          ) : (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { duration: 0.18 } }}
              exit={{ opacity: 0, transition: { duration: 0.12 } }}
              className="grid min-h-64 [grid-area:1/1] place-items-center rounded-xl border border-dashed border-line p-8 text-center text-muted"
            >
              Select a role in the chart to learn more.
            </motion.div>
          )}
        </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
