import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Briefcase, Clock, GraduationCap, MapPin, UserCheck } from "lucide-react";
import type { ReactNode } from "react";
import { JdToc, PrintButton } from "@/components/jd-toc";
import { ButtonLink } from "@/components/ui/button";
import { consultantPhotos, departments, getPosition, officeContact, positions, profileForPosition } from "@/lib/data";
import { DirectContact } from "@/components/direct-contact";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return positions.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = getPosition(slug);
  if (!p) return { title: "Position not found" };
  return { title: p.title, description: p.purpose };
}

function Block({ id, n, title, children }: { id: string; n: number; title: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-28 border-t border-line py-8 first:border-t-0 first:pt-0">
      <h2 className="flex items-baseline gap-3 font-display text-2xl font-semibold">
        <span className="text-base font-bold text-gold-600 tabular-nums">{String(n).padStart(2, "0")}</span>
        {title}
      </h2>
      <div className="mt-4 pl-0 sm:pl-9">{children}</div>
    </section>
  );
}

function List({ items }: { items: string[] }) {
  return (
    <ul className="grid gap-2.5">
      {items.map((i) => (
        <li key={i} className="flex gap-3 leading-relaxed text-muted">
          <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-gold-500" />
          <span>{i}</span>
        </li>
      ))}
    </ul>
  );
}

export default async function PositionPage({ params }: Props) {
  const { slug } = await params;
  const p = getPosition(slug);
  if (!p) notFound();

  const Icon = p.icon;
  const holder = profileForPosition(p.slug);
  const related = positions.filter((r) => r.department === p.department && r.slug !== p.slug && (!p.category || r.category === p.category)).slice(0, 3);

  return (
    <>
      <section className="relative overflow-hidden border-b border-line pt-32 pb-12 sm:pt-40">
        <div className="container-page relative">
          <Link href="/careers" className="no-print inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-fg">
            <ArrowLeft className="size-4" /> All positions
          </Link>
          <div className="mt-6 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="flex items-start gap-5">
              {consultantPhotos[p.slug] ? (
                <Image src={consultantPhotos[p.slug].src} alt={consultantPhotos[p.slug].alt} width={96} height={96} className="size-20 shrink-0 rounded-2xl object-cover sm:size-24" />
              ) : (
                <span className="hidden size-16 shrink-0 place-items-center rounded-lg bg-navy-900 sm:grid text-gold-300 dark:bg-gold-400 dark:text-navy-950">
                <Icon className="size-8" />
              </span>
              )}
              <div>
                {p.isReferenceExample && (
                  <span className="mb-2 inline-block rounded-full bg-gold-400 px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-navy-950 uppercase">
                    Reference example from the manual
                  </span>
                )}
                <h1 className="font-display text-3xl font-semibold text-balance sm:text-5xl">{p.title}</h1>
                {profileForPosition(p.slug) && (
                  <Link
                    href={`/team/${profileForPosition(p.slug)!.slug}`}
                    className="no-print mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-gold-700 hover:underline dark:text-gold-300"
                  >
                    Held by {profileForPosition(p.slug)!.name}: view profile and request a consultation →
                  </Link>
                )}
                <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted">
                  <span className="flex items-center gap-1.5"><Briefcase className="size-4" />{departments[p.department].name}</span>
                  <span className="flex items-center gap-1.5"><MapPin className="size-4" />{p.dutyStation}</span>
                  <span className="flex items-center gap-1.5"><UserCheck className="size-4" />Reports to {p.reportsTo}</span>
                  <span className="flex items-center gap-1.5"><Clock className="size-4" />{p.employmentType}</span>
                  <span className="flex items-center gap-1.5"><GraduationCap className="size-4" />{p.minDegree} · {p.minYears}+ years</span>
                </div>
              </div>
            </div>
            <div className="no-print flex flex-wrap gap-3">
              <PrintButton />
              <ButtonLink href={`/careers/${p.slug}/apply`} variant="gold">
                Apply for this role <ArrowRight className="size-4" />
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>

      {/* Mobile: keep the primary action within thumb reach while reading the long JD. */}
      <div className="no-print fixed inset-x-0 bottom-0 z-40 border-t border-line bg-bg/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden">
        <ButtonLink href={`/careers/${p.slug}/apply`} variant="gold" className="w-full">
          Apply for this role <ArrowRight className="size-4" />
        </ButtonLink>
      </div>

      <section className="pt-14 pb-28 lg:pb-14">
        <div className="container-page grid gap-10 lg:grid-cols-[1fr_18rem]">
          <article className="min-w-0 rounded-3xl border border-line bg-card p-6 sm:p-10">
            <Block id="job-title" n={1} title="Job title"><p className="text-lg font-semibold">{p.title}</p></Block>
            <Block id="department" n={2} title="Department"><p className="text-muted">{departments[p.department].name}</p></Block>
            <Block id="duty-station" n={3} title="Duty station"><p className="text-muted">{p.dutyStation}</p></Block>
            <Block id="reports-to" n={4} title="Reports to"><p className="text-muted">{p.reportsTo}</p></Block>
            <Block id="purpose" n={5} title="Job purpose">
              <p className="border-l-4 border-gold-400 pl-4 text-lg leading-relaxed">{p.purpose}</p>
            </Block>
            <Block id="duties" n={6} title="Major duties and responsibilities"><List items={p.duties} /></Block>
            <Block id="subject-responsibilities" n={7} title="Specific subject-related responsibilities"><List items={p.subjectResponsibilities} /></Block>
            <Block id="qualifications" n={8} title="Required academic qualifications"><List items={p.qualifications} /></Block>
            <Block id="experience" n={9} title="Required work experience"><List items={p.experience} /></Block>
            <Block id="technical" n={10} title="Technical and professional competencies">
              <div className="flex flex-wrap gap-2">
                {p.technical.map((t) => (
                  <span key={t} className="rounded-full border border-line bg-subtle px-3.5 py-1.5 text-sm">{t.replace(/\.$/, "")}</span>
                ))}
              </div>
            </Block>
            <Block id="behavioral" n={11} title="Behavioral competencies"><List items={p.behavioral} /></Block>
            <Block id="kpis" n={12} title="Key performance indicators (KPIs)">
              <ol className="grid gap-3 sm:grid-cols-2">
                {p.kpis.map((k, i) => (
                  <li key={k} className="flex gap-3 rounded-lg border border-line bg-bg p-4 text-sm">
                    <span className="grid size-7 shrink-0 place-items-center rounded-full bg-navy-900 text-xs font-bold text-gold-300">{i + 1}</span>
                    {k}
                  </li>
                ))}
              </ol>
            </Block>
            <Block id="relationships" n={13} title="Working relationships">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-lg bg-subtle p-5">
                  <h3 className="text-sm font-semibold">Internal</h3>
                  <div className="mt-3"><List items={p.relationships.internal} /></div>
                </div>
                <div className="rounded-lg bg-subtle p-5">
                  <h3 className="text-sm font-semibold">External</h3>
                  <div className="mt-3"><List items={p.relationships.external} /></div>
                </div>
              </div>
            </Block>
            <Block id="accountability" n={14} title="Accountability and reporting requirements"><List items={p.accountability} /></Block>

            <div className="no-print mt-6 flex flex-col items-start justify-between gap-4 rounded-lg bg-navy-950 p-6 text-white sm:flex-row sm:items-center">
              <div>
                <p className="font-semibold">Think you&apos;re a fit?</p>
                <p className="text-sm text-white/60">Applications take about 8 minutes. Have your CV ready (PDF or Word, max 5 MB).</p>
              </div>
              <ButtonLink href={`/careers/${p.slug}/apply`} variant="gold">
                Start application <ArrowRight className="size-4" />
              </ButtonLink>
            </div>
          </article>

          <aside className="no-print flex flex-col gap-6 lg:sticky lg:top-28 lg:max-h-[calc(100dvh-8rem)] lg:self-start lg:overflow-y-auto lg:overscroll-contain lg:pb-1">
            <div className="hidden lg:block">
              <JdToc />
            </div>
            <div className="rounded-xl border border-line bg-card p-5">
              <p className="mb-3 text-xs font-bold tracking-widest text-muted uppercase">
                {holder ? `Contact ${holder.name}` : "Contact this team"}
              </p>
              <DirectContact contact={holder?.contact ?? officeContact} name={holder?.name} subject={holder?.subject} layout="grid" />
            </div>
            {related.length > 0 && (
              <div className="rounded-xl border border-line bg-card p-5">
                <p className="mb-3 text-xs font-bold tracking-widest text-muted uppercase">Related roles</p>
                <ul className="grid gap-1">
                  {related.map((r) => (
                    <li key={r.slug}>
                      <Link href={`/careers/${r.slug}`} className="block rounded-lg px-2.5 py-2 text-sm text-muted hover:bg-subtle hover:text-fg">
                        {r.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </aside>
        </div>
      </section>
    </>
  );
}
