import Link from "next/link";
import { Activity, ArrowRight, ArrowUpRight, ClipboardList, Compass, Users } from "lucide-react";
import { AnnouncementCard } from "@/components/announcement-card";
import { OrganizationSchema } from "@/components/organization-schema";
import { Hero } from "@/components/home/hero";
import { JdStandard } from "@/components/home/jd-standard";
import { ButtonLink } from "@/components/ui/button";
import { Counter, Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section";
import { liveAnnouncements } from "@/lib/content";
import { departments, services, stats, subjects } from "@/lib/data";
import { getContent } from "@/lib/server/content";

const process = [
  { icon: Compass, title: "Assess", text: "We review curricula, observe classrooms and analyse learner data to find the real gaps." },
  { icon: ClipboardList, title: "Design", text: "Subject specialists build materials, assessments and plans tailored to your context." },
  { icon: Users, title: "Train", text: "Practical professional development for teachers and leaders, with classroom follow-up." },
  { icon: Activity, title: "Monitor", text: "Quality assurance and M&E track improvement and keep every engagement on course." },
];

const card =
  "rounded-2xl border border-line bg-card transition-[transform,border-color,box-shadow] duration-200 ease-out-strong hover:-translate-y-1 hover:border-gold-400 hover:shadow-lg hover:shadow-navy-950/5";

export default async function HomePage() {
  const content = await getContent();
  const news = liveAnnouncements(content.announcements).slice(0, 3);
  const rowA = subjects.slice(0, 13);
  const rowB = subjects.slice(13);

  return (
    <>
      <OrganizationSchema content={content} />
      <Hero />

      {/* Stats */}
      <section className="border-y border-line bg-card">
        <div className="container-page grid grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-line">
          {stats.map((s, i) => (
            <Reveal key={s.label} delay={i * 0.06} className="flex flex-col gap-1 px-4 py-10 text-center sm:px-8">
              <span className="font-display text-5xl font-semibold text-navy-900 dark:text-gold-300">
                <Counter value={s.value} suffix={s.suffix} />
              </span>
              <span className="text-sm text-muted">{s.label}</span>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Latest announcements: only when there is something to show */}
      {news.length > 0 && (
        <section className="pt-24 sm:pt-32">
          <div className="container-page">
            <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
              <SectionHeading eyebrow="Announcements" title="Latest from Nextstep" />
              <ButtonLink href="/announcements" variant="outline">
                All announcements <ArrowRight className="size-4" />
              </ButtonLink>
            </div>
            <ul className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {news.map((a, i) => (
                <li key={a.id}>
                  <Reveal delay={i * 0.06} className="h-full">
                    <AnnouncementCard item={a} />
                  </Reveal>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* Structure */}
      <section className="py-24 sm:py-32">
        <div className="container-page">
          <SectionHeading
            eyebrow="How we're organised"
            title="Three departments. One standard of excellence."
            description="Leadership that sets direction, subject specialists who go deep, and professional services that cut across every discipline."
          />
          <div className="mt-14 grid gap-5 md:grid-cols-3">
            {Object.values(departments).map((d, i) => {
              const Icon = d.icon;
              return (
                <Reveal key={d.key} delay={i * 0.08}>
                  <Link href={`/departments#${d.key}`} className={`group relative flex h-full flex-col gap-5 overflow-hidden p-8 ${card}`}>
                    <span className="absolute -top-6 -right-2 font-display text-[9rem] leading-none font-bold text-subtle transition-colors group-hover:text-gold-100 dark:group-hover:text-gold-400/10">
                      {d.letter}
                    </span>
                    <span className="relative grid size-14 place-items-center rounded-xl bg-navy-900 text-gold-300 dark:bg-gold-400 dark:text-navy-950">
                      <Icon className="size-6" />
                    </span>
                    <div className="relative">
                      <h3 className="font-display text-2xl font-semibold">{d.name}</h3>
                      <p className="mt-3 leading-relaxed text-muted">{d.summary}</p>
                    </div>
                    <span className="relative mt-auto inline-flex items-center gap-1.5 text-sm font-semibold text-gold-700 dark:text-gold-300">
                      Learn more <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                    </span>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Subjects marquee */}
      <section className="overflow-hidden bg-navy-900 py-24 text-white">
        <div className="container-page flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.16em] text-gold-300 uppercase">Subject consultancy</p>
            <h2 className="mt-3 font-display text-4xl font-semibold text-balance sm:text-5xl">
              A dedicated specialist for every subject you teach.
            </h2>
          </div>
          <ButtonLink href="/consultants" variant="gold">
            Meet all 25 <ArrowRight className="size-4" />
          </ButtonLink>
        </div>
        <div className="mt-14 flex flex-col gap-4 [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
          {[rowA, rowB].map((row, r) => (
            <div key={r} className="flex w-max animate-marquee gap-4 hover:[animation-play-state:paused]" style={r ? { animationDirection: "reverse" } : undefined}>
              {[...row, ...row].map((sub, i) => {
                const Icon = sub.icon;
                return (
                  <Link
                    key={`${sub.slug}-${i}`}
                    href="/consultants"
                    tabIndex={i >= row.length ? -1 : undefined}
                    aria-hidden={i >= row.length || undefined}
                    className="flex shrink-0 items-center gap-3 rounded-xl border border-white/15 px-5 py-4 transition-colors hover:border-gold-400 hover:bg-white/5"
                  >
                    <Icon className="size-5 text-gold-300" />
                    <span className="font-medium whitespace-nowrap">{sub.name}</span>
                  </Link>
                );
              })}
            </div>
          ))}
        </div>
      </section>

      {/* Services bento */}
      <section className="py-24 sm:py-32">
        <div className="container-page">
          <SectionHeading
            eyebrow="Professional services"
            title="Cross-cutting expertise that moves the needle."
            description="Nine service lines draw on our subject consultants to deliver complete solutions, from a single workshop to a multi-year program."
          />
          <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((s, i) => {
              const Icon = s.icon;
              return (
                <Reveal key={s.slug} delay={(i % 3) * 0.06} className={i === 0 || i === 6 ? "lg:col-span-2" : ""}>
                  <Link href={`/services#${s.slug}`} className={`group flex h-full flex-col gap-4 p-7 ${card}`}>
                    <div className="flex items-start justify-between">
                      <span className="grid size-12 place-items-center rounded-xl bg-gold-50 text-gold-700 dark:bg-gold-400/10 dark:text-gold-300">
                        <Icon className="size-5" />
                      </span>
                      <ArrowUpRight className="size-5 text-muted transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-gold-600" />
                    </div>
                    <h3 className="text-lg font-semibold first-letter:uppercase">{s.name}</h3>
                    <p className="text-sm leading-relaxed text-muted">{s.summary}</p>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Process */}
      <section className="border-y border-line bg-subtle py-24 sm:py-32">
        <div className="container-page">
          <SectionHeading eyebrow="Our approach" title="From diagnosis to lasting improvement." align="center" />
          <div className="relative mt-16 grid gap-10 sm:grid-cols-2 md:grid-cols-4 md:gap-8">
            <div className="absolute top-7 right-[12%] left-[12%] hidden h-px bg-gold-400/60 md:block" />
            {process.map((p, i) => {
              const Icon = p.icon;
              return (
                <Reveal key={p.title} delay={i * 0.08} className="relative flex flex-col items-center gap-4 text-center">
                  <span className="relative grid size-14 place-items-center rounded-full border-4 border-subtle bg-navy-900 text-gold-300 dark:bg-gold-400 dark:text-navy-950">
                    <Icon className="size-6" />
                  </span>
                  <span className="text-xs font-semibold tracking-[0.16em] text-gold-700 uppercase dark:text-gold-300">Step {i + 1}</span>
                  <h3 className="font-display text-2xl font-semibold">{p.title}</h3>
                  <p className="max-w-xs text-sm leading-relaxed text-muted">{p.text}</p>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* JD standard */}
      <section className="py-24 sm:py-32">
        <div className="container-page">
          <SectionHeading
            eyebrow="Every role, one standard"
            title="A 14-part job description behind every consultant."
            description="Every position at Nextstep follows the same professional format, so clients and candidates know exactly what each role delivers. Explore it below."
          />
          <div className="mt-14">
            <JdStandard />
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="pb-24 sm:pb-32">
        <div className="container-page">
          <Reveal className="rounded-3xl bg-navy-900 px-8 py-16 text-center text-white sm:px-16 sm:py-20">
            <h2 className="mx-auto max-w-3xl font-display text-4xl font-semibold text-balance sm:text-5xl">
              Ready to take the next step for your learners?
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-lg text-white/70">
              Tell us about your school, program or project. A consultant will reply within two working days.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <ButtonLink href="/contact" variant="gold" size="lg">
                Book a consultation <ArrowRight className="size-4" />
              </ButtonLink>
              <ButtonLink href="/careers" variant="outline" size="lg" className="border-white/30 bg-transparent text-white hover:border-white hover:bg-white/5">
                Join our team
              </ButtonLink>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
