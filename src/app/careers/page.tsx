import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CalendarClock, MapPin, Users } from "lucide-react";
import { PositionsBrowser } from "@/components/positions-browser";
import { ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/ui/reveal";
import { PageHero } from "@/components/ui/section";
import { openJobs } from "@/lib/content";
import { departments, getPosition, positions } from "@/lib/data";
import { getContent } from "@/lib/server/content";

export const metadata: Metadata = {
  title: "Careers & job descriptions",
  description: "Open vacancies at Nextstep Education Consultancy, and every position documented with our 14-part job description standard.",
  alternates: { canonical: "/careers" },
};

const formatDeadline = (d: string) =>
  new Date(`${d}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export default async function CareersPage() {
  const jobs = openJobs((await getContent()).jobs);

  return (
    <>
      <PageHero
        eyebrow="Careers"
        title={
          <>
            Shape the future of <span className="text-gold-600">Ethiopian education.</span>
          </>
        }
        description={`See our open vacancies, or browse all ${positions.length} positions in our Job Description Manual. Every role has a clear purpose, measurable KPIs and a defined reporting line.`}
      />

      <section id="vacancies" className="scroll-mt-24 pt-16 sm:pt-20">
        <div className="container-page">
          <h2 className="font-display text-3xl font-semibold sm:text-4xl">Open vacancies</h2>
          {jobs.length === 0 ? (
            <p className="mt-4 max-w-2xl rounded-3xl border border-dashed border-line p-6 text-muted">
              There are no open vacancies right now. You can still apply for any role below and we will keep your application on file.
            </p>
          ) : (
            <ul className="mt-8 grid gap-5 md:grid-cols-2">
              {jobs.map((j, i) => {
                const role = getPosition(j.positionSlug);
                if (!role) return null;
                return (
                  <li key={j.id}>
                  <Reveal delay={Math.min(i, 5) * 0.04} className="flex h-full flex-col rounded-3xl border border-line bg-card p-6 sm:p-7">
                    <p className="text-xs font-bold tracking-wider text-gold-700 uppercase dark:text-gold-300">{departments[role.department].name}</p>
                    <h3 className="mt-2 font-display text-2xl font-semibold text-balance">{j.title || role.title}</h3>
                    <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-muted">
                      <span className="flex items-center gap-1.5">
                        <Users className="size-4" /> {j.openings} opening{j.openings === 1 ? "" : "s"} · {j.employmentType}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <MapPin className="size-4" /> {j.location}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <CalendarClock className="size-4" /> {j.deadline ? `Apply by ${formatDeadline(j.deadline)}` : "Open until filled"}
                      </span>
                    </div>
                    <p className="mt-4 whitespace-pre-line leading-relaxed text-muted">{j.summary}</p>
                    <div className="mt-auto flex flex-wrap items-center gap-4 pt-6">
                      <ButtonLink href={`/careers/${role.slug}/apply`} variant="gold">
                        Apply now <ArrowRight className="size-4" />
                      </ButtonLink>
                      <Link href={`/careers/${role.slug}`} className="text-sm font-semibold text-gold-700 hover:underline dark:text-gold-300">
                        Full job description
                      </Link>
                    </div>
                  </Reveal>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>

      <section className="py-16 sm:py-20">
        <div className="container-page">
          <h2 className="mb-8 font-display text-3xl font-semibold sm:text-4xl">All positions</h2>
          <PositionsBrowser />
        </div>
      </section>
    </>
  );
}
