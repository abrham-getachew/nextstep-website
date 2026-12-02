import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Phone } from "lucide-react";
import { ManagerContact } from "@/components/manager-contact";
import { SubjectExplorer } from "@/components/subject-explorer";
import { ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/ui/reveal";
import { PageHero } from "@/components/ui/section";
import { subjects } from "@/lib/data";
import { MD_SLUG, managementTeam, managerOf, type ManagerInfo, type Profile } from "@/lib/content";
import { getContent } from "@/lib/server/content";

export const metadata: Metadata = {
  title: "Consultants",
  description: "Subject specialists in 25 areas, from Mathematics to Early Childhood Education, and the management of Nextstep Education Consultancy.",
  // Also served at /team (old address); tell search engines which one is the real page.
  alternates: { canonical: "/consultants" },
};

function initials(name: string) {
  return name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("");
}

function PersonCard({
  person,
  role,
  showContact,
  showPhoto = true,
  manager,
  index,
}: {
  person: Profile;
  manager?: ManagerInfo;
  role: string;
  showContact?: boolean;
  /** The client asked for no photo on the manager card for now: initials are shown instead. */
  showPhoto?: boolean;
  index: number;
}) {
  const photo = showPhoto && person.photo ? { src: person.photo } : undefined;
  return (
    <Reveal delay={Math.min(index, 5) * 0.04} className="h-full">
      <Link
        href={`/consultants/${person.slug}`}
        className="group flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-card transition-[transform,border-color,box-shadow] duration-200 ease-out-strong hover:-translate-y-1 hover:border-gold-400 hover:shadow-lg hover:shadow-navy-950/5 active:scale-[0.99]"
      >
        <div className="relative aspect-[4/5] overflow-hidden bg-subtle">
          {photo ? (
            <Image
              src={photo.src}
              alt={person.name}
              fill
              sizes="(min-width: 1024px) 26rem, (min-width: 640px) 50vw, 100vw"
              className="object-cover object-top transition-transform duration-300 ease-out-strong group-hover:scale-[1.03]"
            />
          ) : (
            <div className="grid h-full place-items-center">
              <span className="grid size-28 place-items-center rounded-full bg-navy-900 font-display text-4xl font-semibold text-gold-300" aria-hidden>
                {initials(person.name)}
              </span>
            </div>
          )}
        </div>
        <div className="flex flex-1 flex-col gap-1 p-6">
          <p className="font-display text-xl font-semibold">{person.name}</p>
          <p className="text-muted">{role}</p>
          {showContact && manager && (
            <ul className="mt-2 grid gap-0.5 text-sm">
              {manager.phones.map((ph) => (
                <li key={ph.tel} className="flex items-center gap-1.5 tabular-nums">
                  <Phone className="size-3.5 text-gold-600" /> {ph.display}
                </li>
              ))}
              <li className="break-all text-muted">{manager.email}</li>
            </ul>
          )}
          <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-gold-700 dark:text-gold-300">
            View profile <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </span>
        </div>
      </Link>
    </Reveal>
  );
}

export default async function ConsultantsPage() {
  const content = await getContent();
  const manager = managerOf(content);
  const team = managementTeam(content.profiles);
  const md = team.find((t) => t.role.slug === MD_SLUG);
  const others = team.filter((t) => t.role.slug !== MD_SLUG);

  return (
    <>
      <PageHero
        eyebrow="Consultants"
        title={
          <>
            The people behind <span className="text-gold-600">your next step.</span>
          </>
        }
        description="Every consultation is arranged through our Managing Director, who matches you with the right specialist."
      />

      <section id="specialists" className="scroll-mt-24 py-16 sm:py-20">
        <div className="container-page">
          <h2 className="font-display text-3xl font-semibold sm:text-4xl">Subject specialists</h2>
          <p className="mt-2 max-w-2xl text-muted">
            A specialist for each of {subjects.length} subject areas. Choose a subject to see what they focus on; requests are arranged through our Managing Director.
          </p>
          <div className="mt-10">
            <SubjectExplorer profiles={content.profiles} manager={manager} />
          </div>
        </div>
      </section>

      <section id="management" className="scroll-mt-24 border-y border-line bg-subtle py-16 sm:py-20">
        <div className="container-page">
          <h2 className="font-display text-3xl font-semibold sm:text-4xl">Management</h2>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {md && <PersonCard person={md.profile} role={manager.title} showContact manager={manager} showPhoto={false} index={0} />}
            <Reveal delay={0.06} className="flex flex-col justify-center rounded-3xl border border-line bg-card p-7 sm:p-9 lg:col-span-2">
              <h3 className="font-display text-2xl font-semibold">How to reach a specialist</h3>
              <ManagerContact manager={manager} className="mt-4" />
              <div className="mt-6">
                <ButtonLink href="/contact" variant="gold">
                  Request a consultation <ArrowRight className="size-4" />
                </ButtonLink>
              </div>
            </Reveal>
            {others.map(({ profile, role }, i) => (
              <PersonCard key={`${role.slug}-${profile.slug}`} person={profile} role={role.title} index={i + 1} />
            ))}
          </div>
        </div>
      </section>

      <section className="py-10">
        <div className="container-page flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
          <p className="text-muted">
            <span className="font-semibold text-fg">Join our team.</span> We are hiring education consultants and coordinators.
          </p>
          <Link href="/careers" className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-gold-700 dark:text-gold-300">
            Open positions <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>
    </>
  );
}
