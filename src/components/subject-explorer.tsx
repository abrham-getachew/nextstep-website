"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Search, X } from "lucide-react";
import { useDeferredValue, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { consultantPhotos, officeContact, profileForPosition, subjectCategories, subjects, type Subject, type SubjectCategory } from "@/lib/data";
import { EASE_DRAWER, EASE_OUT } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { DirectContact } from "./direct-contact";
import { buttonClasses } from "./ui/button";

export function SubjectExplorer() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<SubjectCategory | "All">("All");
  const [open, setOpen] = useState<Subject | null>(null);
  // Typing is high-frequency: no layout animation per keystroke. Category changes still animate.
  const [animateLayout, setAnimateLayout] = useState(true);
  const deferred = useDeferredValue(query);

  const results = useMemo(() => {
    const q = deferred.trim().toLowerCase();
    return subjects.filter(
      (s) =>
        (category === "All" || s.category === category) &&
        (!q || s.name.toLowerCase().includes(q) || s.position.toLowerCase().includes(q) || s.focus.some((f) => f.toLowerCase().includes(q))),
    );
  }, [deferred, category]);

  const counts = useMemo(() => {
    const c: Record<string, number> = { All: subjects.length };
    for (const s of subjects) c[s.category] = (c[s.category] ?? 0) + 1;
    return c;
  }, []);

  return (
    <div>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted" />
          <label htmlFor="subject-search" className="sr-only">
            Search subjects
          </label>
          <input
            id="subject-search"
            type="search"
            value={query}
            maxLength={60}
            onChange={(e) => {
              setAnimateLayout(false);
              setQuery(e.target.value);
            }}
            placeholder="Search subjects, e.g. physics, reading…"
            className="h-12 w-full rounded-full border border-line bg-card pr-10 pl-11 text-sm outline-none focus:border-gold-500 focus:ring-4 focus:ring-gold-400/20"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setAnimateLayout(false);
                setQuery("");
              }}
              className="absolute top-1/2 right-3 grid size-7 -translate-y-1/2 place-items-center rounded-full hover:bg-subtle"
              aria-label="Clear search"
            >
              <X className="size-4" />
            </button>
          )}
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
          {(["All", ...subjectCategories] as const).map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => {
                setAnimateLayout(true);
                setCategory(c);
              }}
              aria-pressed={category === c}
              className={cn(
                "rounded-full border px-4 py-2 text-sm font-medium transition-[transform,background-color,border-color,color] duration-150 ease-out-strong active:scale-[0.97]",
                category === c
                  ? "border-navy-900 bg-navy-900 text-white dark:border-gold-400 dark:bg-gold-400 dark:text-navy-950"
                  : "border-line bg-card text-muted hover:text-fg",
              )}
            >
              {c} <span className="ml-1 opacity-60">{counts[c]}</span>
            </button>
          ))}
        </div>
      </div>

      <p className="mt-6 text-sm text-muted" aria-live="polite">
        Showing {results.length} of {subjects.length} subject consultants
      </p>

      <motion.ul layout={animateLayout} className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        <AnimatePresence mode="popLayout" initial={false}>
          {results.map((s) => {
            const Icon = s.icon;
            return (
              <motion.li
                key={s.slug}
                layout={animateLayout}
                initial={animateLayout ? { opacity: 0, scale: 0.96 } : false}
                animate={{ opacity: 1, scale: 1 }}
                exit={animateLayout ? { opacity: 0, scale: 0.96, transition: { duration: 0.15, ease: EASE_OUT } } : { opacity: 0, transition: { duration: 0 } }}
                transition={{ duration: 0.2, ease: EASE_OUT }}
              >
                <button
                  type="button"
                  onClick={() => setOpen(s)}
                  className="group flex h-full w-full flex-col gap-4 rounded-3xl border border-line bg-card p-6 text-left transition-[transform,border-color,box-shadow] duration-200 ease-out-strong hover:-translate-y-1 hover:border-gold-400 hover:shadow-lg hover:shadow-navy-950/5 active:scale-[0.98]"
                >
                  <div className="flex items-start justify-between">
                    {consultantPhotos[s.slug] ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={consultantPhotos[s.slug].src}
                        alt={consultantPhotos[s.slug].alt}
                        className="size-12 rounded-xl object-cover object-top ring-2 ring-gold-400/60"
                      />
                    ) : (
                      <span className="grid size-12 place-items-center rounded-xl bg-subtle text-navy-700 transition group-hover:bg-navy-900 group-hover:text-gold-300 dark:text-gold-300">
                        <Icon className="size-6" />
                      </span>
                    )}
                    <span className="text-xs font-bold text-muted tabular-nums">#{String(s.no).padStart(2, "0")}</span>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold">{s.name}</h3>
                    {profileForPosition(s.slug) && <p className="text-sm font-medium text-gold-700 dark:text-gold-300">{profileForPosition(s.slug)!.name}</p>}
                    <p className="mt-1 text-sm text-muted">{s.position}</p>
                  </div>
                  <span className="mt-auto inline-flex w-fit rounded-full bg-gold-50 px-2.5 py-1 text-xs font-medium text-gold-700 dark:bg-gold-400/10 dark:text-gold-300">
                    {s.category}
                  </span>
                </button>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </motion.ul>

      {results.length === 0 && (
        <div className="mt-6 rounded-xl border border-dashed border-line p-12 text-center">
          <p className="font-semibold">No subjects match “{query}”.</p>
          <button
            type="button"
            onClick={() => {
              setAnimateLayout(true);
              setQuery("");
              setCategory("All");
            }}
            className="mt-3 text-sm font-semibold text-gold-600 hover:underline"
          >
            Reset filters
          </button>
        </div>
      )}

      <SubjectModal subject={open} onClose={() => setOpen(null)} />
    </div>
  );
}

const desktopQuery = "(min-width: 640px)";
function useIsDesktop() {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(desktopQuery);
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia(desktopQuery).matches,
    () => true,
  );
}

function SubjectModal({ subject, onClose }: { subject: Subject | null; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const desktop = useIsDesktop();

  useEffect(() => {
    if (!subject) return;
    const prev = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return onClose();
      // Focus trap: keep Tab inside the dialog.
      if (e.key !== "Tab" || !dialogRef.current) return;
      const els = dialogRef.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled])");
      const first = els[0];
      const last = els[els.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      prev?.focus();
    };
  }, [subject, onClose]);

  // Desktop: centred modal scaling from 0.96. Mobile: bottom sheet sliding up by its own height.
  const hidden = desktop ? { opacity: 0, scale: 0.96 } : { y: "100%" };
  const shown = desktop ? { opacity: 1, scale: 1 } : { y: 0 };

  return (
    <AnimatePresence>
      {subject && (
        <motion.div
          className="fixed inset-0 z-[60] grid place-items-end bg-navy-950/60 p-0 sm:place-items-center sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, transition: { duration: 0.2 } }}
          exit={{ opacity: 0, transition: { duration: 0.15 } }}
          onClick={onClose}
        >
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="subject-modal-title"
            initial={hidden}
            animate={{ ...shown, transition: desktop ? { duration: 0.2, ease: EASE_OUT } : { duration: 0.4, ease: EASE_DRAWER } }}
            exit={{ ...hidden, transition: { duration: desktop ? 0.15 : 0.25, ease: EASE_OUT } }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[92dvh] w-full max-w-lg overflow-y-auto overscroll-contain rounded-t-3xl border border-line bg-card p-8 pb-[max(2rem,env(safe-area-inset-bottom))] sm:rounded-xl"
          >
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              className="absolute top-4 right-4 grid size-9 place-items-center rounded-full hover:bg-subtle"
              aria-label="Close"
            >
              <X className="size-4" />
            </button>
            {consultantPhotos[subject.slug] ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={consultantPhotos[subject.slug].src} alt={consultantPhotos[subject.slug].alt} className="size-20 rounded-2xl object-cover" />
            ) : (
              <span className="grid size-14 place-items-center rounded-xl bg-navy-900 text-gold-300">
                <subject.icon className="size-7" />
              </span>
            )}
            <p className="mt-5 text-xs font-bold tracking-widest text-gold-600 uppercase">{subject.category}</p>
            <h2 id="subject-modal-title" className="mt-1 font-display text-3xl font-semibold">
              {profileForPosition(subject.slug)?.name ?? subject.position}
            </h2>
            {profileForPosition(subject.slug) && <p className="mt-1 font-medium text-muted">{subject.position}</p>}
            <h3 className="mt-6 text-sm font-semibold">Subject-specific focus</h3>
            <ul className="mt-3 grid gap-2.5 text-sm text-muted">
              {subject.focus.map((f) => (
                <li key={f} className="flex gap-2.5">
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-gold-500" />
                  {f}
                </li>
              ))}
            </ul>
            <div className="mt-6 rounded-2xl border border-line bg-subtle p-4">
              <p className="mb-3 text-sm font-semibold">
                {profileForPosition(subject.slug)
                  ? `Message or call ${profileForPosition(subject.slug)!.name.split(" ")[0]} directly`
                  : `Reach the ${subject.name} specialist through our office`}
              </p>
              <DirectContact
                contact={profileForPosition(subject.slug)?.contact ?? officeContact}
                name={profileForPosition(subject.slug)?.name}
                subject={subject.name}
              />
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              {profileForPosition(subject.slug) ? (
                <>
                  <Link href={`/team/${profileForPosition(subject.slug)!.slug}#request`} className={buttonClasses({ variant: "gold" })}>
                    Request {profileForPosition(subject.slug)!.name.split(" ")[0]} <ArrowRight className="size-4" />
                  </Link>
                  <Link href={`/team/${profileForPosition(subject.slug)!.slug}`} className={buttonClasses({ variant: "outline" })}>
                    View profile
                  </Link>
                </>
              ) : (
                <>
                  <Link href={`/contact?service=subject-consultancy&subject=${encodeURIComponent(subject.name)}`} className={buttonClasses({ variant: "gold" })}>
                    Request this expert <ArrowRight className="size-4" />
                  </Link>
                  <Link href={`/careers/${subject.slug}`} className={buttonClasses({ variant: "outline" })}>
                    View job description
                  </Link>
                </>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
