import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Briefcase, GraduationCap, Phone } from "lucide-react";
import { ManagerContact } from "@/components/manager-contact";
import { ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/ui/reveal";
import { PageHero } from "@/components/ui/section";
import { consultantPhotos, consultantProfiles, getPosition, managerContact, subjects, type ConsultantProfile } from "@/lib/data";

export const metadata: Metadata = {
  title: "Our team",
  description: "The people of Nextstep Education Consultancy and the subject specialists available on request.",
};

function rolesOf(p: ConsultantProfile) {
  return [...(p.alsoHolds ?? []), p.positionSlug].map((s) => getPosition(s)?.title).filter(Boolean) as string[];
}

function PersonCard({ person, index }: { person: ConsultantProfile; index: number }) {
  const photo = consultantPhotos[person.positionSlug];
  const isManager = person.name === managerContact.name;
  return (
    <Reveal delay={Math.min(index, 5) * 0.04} className="h-full">
      <Link
        href={`/team/${person.slug}`}
        className="group flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-card transition-[transform,border-color,box-shadow] duration-200 ease-out-strong hover:-translate-y-1 hover:border-gold-400 hover:shadow-lg hover:shadow-navy-950/5 active:scale-[0.99]"
      >
        <div className="relative aspect-[4/5] overflow-hidden bg-subtle">
          {photo ? (
            <Image
              src={photo.src}
              alt={person.name}
              fill
              sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 80vw"
              className="object-cover object-top transition-transform duration-300 ease-out-strong group-hover:scale-[1.03]"
            />
          ) : (
            <div className="grid h-full place-items-center">
              <span className="grid size-24 place-items-center rounded-full bg-navy-900 font-display text-3xl font-semibold text-gold-300" aria-hidden>
                {person.name
                  .split(" ")
                  .map((w) => w[0])
                  .slice(0, 2)
                  .join("")}
              </span>
            </div>
          )}
        </div>
        <div className="flex flex-1 flex-col gap-1 p-5">
          <p className="font-display text-lg font-semibold">{person.name}</p>
          {rolesOf(person).map((r) => (
            <p key={r} className="text-sm text-muted">
              {r}
            </p>
          ))}
          {isManager && (
            <ul className="mt-2 grid gap-0.5 text-sm">
              {managerContact.phones.map((ph) => (
                <li key={ph.tel} className="flex items-center gap-1.5 tabular-nums">
                  <Phone className="size-3.5 text-gold-600" /> {ph.display}
                </li>
              ))}
              <li className="break-all text-muted">{managerContact.email}</li>
            </ul>
          )}
          <span className="mt-auto inline-flex items-center gap-1 pt-3 text-sm font-semibold text-gold-700 dark:text-gold-300">
            View profile <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </span>
        </div>
      </Link>
    </Reveal>
  );
}

export default function TeamPage() {
  return (
    <>
      <PageHero
        eyebrow="Our team"
        title={
          <>
            The people behind <span className="text-gold-600">your next step.</span>
          </>
        }
        description="Every consultation is arranged through our Managing Director, who matches you with the right specialist."
      />

      <section className="py-16 sm:py-20">
        <div className="container-page">
          <h2 className="font-display text-3xl font-semibold sm:text-4xl">Management</h2>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-[minmax(0,20rem)_1fr]">
            {consultantProfiles.map((p, i) => (
              <PersonCard key={p.slug} person={p} index={i} />
            ))}
            <Reveal delay={0.06} className="flex flex-col justify-center rounded-3xl border border-line bg-card p-7 sm:p-9">
              <h3 className="font-display text-2xl font-semibold">How to reach a specialist</h3>
              <ManagerContact className="mt-4" />
              <div className="mt-6">
                <ButtonLink href="/contact" variant="gold">
                  Request a consultation <ArrowRight className="size-4" />
                </ButtonLink>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="border-y border-line bg-subtle py-16 sm:py-20">
        <div className="container-page grid gap-6 md:grid-cols-2">
          <Reveal className="flex flex-col gap-3 rounded-3xl border border-line bg-card p-7 sm:p-9">
            <GraduationCap className="size-7 text-gold-600" />
            <h2 className="font-display text-2xl font-semibold">Subject specialists</h2>
            <p className="text-muted">
              Specialists are available in {subjects.length} subject areas. Choose a subject and we will arrange the right expert for you.
            </p>
            <Link href="/consultants" className="mt-auto inline-flex items-center gap-1 pt-2 text-sm font-semibold text-gold-700 dark:text-gold-300">
              Browse subjects <ArrowRight className="size-4" />
            </Link>
          </Reveal>
          <Reveal delay={0.06} className="flex flex-col gap-3 rounded-3xl border border-line bg-card p-7 sm:p-9">
            <Briefcase className="size-7 text-gold-600" />
            <h2 className="font-display text-2xl font-semibold">Join our team</h2>
            <p className="text-muted">We are hiring education consultants and coordinators. See the open positions and apply online.</p>
            <Link href="/careers" className="mt-auto inline-flex items-center gap-1 pt-2 text-sm font-semibold text-gold-700 dark:text-gold-300">
              Open positions <ArrowRight className="size-4" />
            </Link>
          </Reveal>
        </div>
      </section>
    </>
  );
}
