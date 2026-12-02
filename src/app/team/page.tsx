import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Phone } from "lucide-react";
import { ManagerContact } from "@/components/manager-contact";
import { ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/ui/reveal";
import { PageHero } from "@/components/ui/section";
import { consultantPhotos, consultantProfiles, getPosition, managerContact, subjects, type ConsultantProfile } from "@/lib/data";

export const metadata: Metadata = {
  title: "Our team",
  description: "The subject specialists and management of Nextstep Education Consultancy.",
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
  index,
}: {
  person: ConsultantProfile;
  role: string;
  showContact?: boolean;
  /** The client asked for no photo on the manager card for now: initials are shown instead. */
  showPhoto?: boolean;
  index: number;
}) {
  const photo = showPhoto ? consultantPhotos[person.positionSlug] : undefined;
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
          {showContact && (
            <ul className="mt-2 grid gap-0.5 text-sm">
              {managerContact.phones.map((ph) => (
                <li key={ph.tel} className="flex items-center gap-1.5 tabular-nums">
                  <Phone className="size-3.5 text-gold-600" /> {ph.display}
                </li>
              ))}
              <li className="break-all text-muted">{managerContact.email}</li>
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

const MD_SLUG = "managing-director-general-manager";

export default function TeamPage() {
  const specialists = consultantProfiles.filter((p) => p.subject);
  const managers = consultantProfiles.filter((p) => p.positionSlug === MD_SLUG || p.alsoHolds?.includes(MD_SLUG));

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

      <section id="specialists" className="scroll-mt-24 py-16 sm:py-20">
        <div className="container-page">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-display text-3xl font-semibold sm:text-4xl">Subject specialists</h2>
              <p className="mt-2 max-w-2xl text-muted">Experts in {subjects.length} subject areas. Requests are arranged through our Managing Director.</p>
            </div>
            <Link href="/consultants" className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-gold-700 dark:text-gold-300">
              Browse all subjects <ArrowRight className="size-4" />
            </Link>
          </div>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {specialists.map((p, i) => (
              <PersonCard key={p.slug} person={p} role={getPosition(p.positionSlug)?.title ?? ""} index={i} />
            ))}
          </div>
        </div>
      </section>

      <section id="management" className="scroll-mt-24 border-y border-line bg-subtle py-16 sm:py-20">
        <div className="container-page">
          <h2 className="font-display text-3xl font-semibold sm:text-4xl">Management</h2>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {managers.map((p, i) => (
              <PersonCard key={p.slug} person={p} role={managerContact.title} showContact showPhoto={false} index={i} />
            ))}
            <Reveal delay={0.06} className="flex flex-col justify-center rounded-3xl border border-line bg-card p-7 sm:p-9 lg:col-span-2">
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
