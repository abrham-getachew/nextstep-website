import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CircleCheck } from "lucide-react";
import { buttonClasses } from "@/components/ui/button";
import { Reveal } from "@/components/ui/reveal";
import { PageHero } from "@/components/ui/section";
import { services } from "@/lib/data";

export const metadata: Metadata = {
  title: "Services",
  description: "Nine cross-cutting professional services: teacher training, curriculum, research, assessment, school improvement, EdTech and more.",
  alternates: { canonical: "/services" },
};

export default function ServicesPage() {
  return (
    <>
      <PageHero
        eyebrow="Cross-cutting professional services"
        title="Complete solutions, not just advice."
        description="Our professional service lines combine project management with deep subject expertise, from a one-day workshop to a multi-year national program."
      >
        <nav aria-label="Jump to service" className="mt-2 flex flex-wrap gap-2">
          {services.map((s) => (
            <a
              key={s.slug}
              href={`#${s.slug}`}
              className="rounded-full border border-line bg-card px-3 py-1.5 text-xs font-medium text-muted capitalize transition hover:border-gold-400 hover:text-fg"
            >
              {s.name.split(" and ")[0]}
            </a>
          ))}
        </nav>
      </PageHero>

      <section className="py-20">
        <div className="container-page grid gap-6">
          {services.map((s, i) => {
            const Icon = s.icon;
            return (
              <Reveal key={s.slug}>
                <article
                  id={s.slug}
                  className="group grid scroll-mt-28 gap-8 rounded-3xl border border-line bg-card p-8 transition hover:border-gold-400/60 sm:p-10 lg:grid-cols-[auto_1fr_1fr]"
                >
                  <div className="flex items-start gap-4 lg:flex-col">
                    <span className="font-display text-5xl font-semibold text-gold-400/70 tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                    <span className="grid size-14 place-items-center rounded-lg bg-navy-900 text-gold-300 dark:bg-gold-400 dark:text-navy-950">
                      <Icon className="size-6" />
                    </span>
                  </div>
                  <div>
                    <h2 className="font-display text-2xl font-semibold capitalize sm:text-3xl">{s.name}</h2>
                    <p className="mt-3 leading-relaxed text-muted">{s.summary}</p>
                    <p className="mt-4 text-sm">
                      <span className="text-muted">Service lead: </span>
                      <span className="font-semibold">{s.role}</span>
                    </p>
                  </div>
                  <div className="flex flex-col gap-5">
                    <ul className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-1">
                      {s.deliverables.map((d) => (
                        <li key={d} className="flex items-center gap-2.5 text-sm">
                          <CircleCheck className="size-4 shrink-0 text-gold-600" />
                          {d}
                        </li>
                      ))}
                    </ul>
                    <Link href={`/contact?service=${s.slug}`} className={buttonClasses({ variant: "outline", size: "sm", className: "w-fit" })}>
                      Request this service <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                    </Link>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      </section>
    </>
  );
}
