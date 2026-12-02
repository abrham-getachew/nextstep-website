import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Phone } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";
import { PageHero } from "@/components/ui/section";
import { consultantPhotos, departments, managerContact, positions, profileForPosition, teamNames, type Position } from "@/lib/data";

export const metadata: Metadata = {
  title: "Our team",
  description: "The managers, subject specialists and service leads of Nextstep Education Consultancy.",
};

const groups = [
  { key: "management", title: "Management", note: "Leadership responsible for strategy, academic quality and operations." },
  { key: "academic", title: "Subject specialists", note: "A designated education consultant for each of 25 subject areas." },
  { key: "professional", title: "Service leads", note: "Coordinators who run each cross-cutting professional service." },
] as const;

function nameFor(p: Position) {
  if (p.title === managerContact.title && managerContact.name) return managerContact.name;
  return teamNames[p.slug] ?? "";
}

function TeamCard({ p, index }: { p: Position; index: number }) {
  const photo = consultantPhotos[p.slug];
  const name = nameFor(p);
  const Icon = p.icon;
  const profile = profileForPosition(p.slug);
  const contact = profile?.contact ?? (p.title === managerContact.title && managerContact.name ? managerContact : null);

  return (
    <Reveal delay={Math.min(index, 5) * 0.04} className="h-full">
      <Link
        href={profile ? `/team/${profile.slug}` : `/careers/${p.slug}`}
        className="group flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-card transition-[transform,border-color,box-shadow] duration-200 ease-out-strong hover:-translate-y-1 hover:border-gold-400 hover:shadow-lg hover:shadow-navy-950/5 active:scale-[0.99]"
      >
        <div className="relative aspect-[4/5] overflow-hidden bg-subtle">
          {photo ? (
            <Image
              src={photo.src}
              alt={photo.alt}
              fill
              sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
              className="object-cover object-top transition-transform duration-300 ease-out-strong group-hover:scale-[1.03]"
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
              {name ? (
                <span className="grid size-24 place-items-center rounded-full bg-navy-900 font-display text-3xl font-semibold text-gold-300" aria-hidden>
                  {name
                    .split(" ")
                    .map((w) => w[0])
                    .slice(0, 2)
                    .join("")}
                </span>
              ) : (
                <>
                  <span className="grid size-16 place-items-center rounded-2xl bg-card text-navy-700 ring-1 ring-line dark:text-gold-300">
                    <Icon className="size-7" />
                  </span>
                  <span className="rounded-full bg-card px-3 py-1 text-[11px] font-medium text-muted ring-1 ring-line">Profile coming soon</span>
                </>
              )}
            </div>
          )}
          {p.isReferenceExample && (
            <span className="absolute top-3 left-3 rounded-full bg-gold-400 px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-navy-950 uppercase">
              Lead specialist
            </span>
          )}
        </div>
        <div className="flex flex-1 flex-col gap-1 p-5">
          {name && <p className="font-display text-lg font-semibold">{name}</p>}
          <p className={name ? "text-sm text-muted" : "font-semibold"}>{p.title}</p>
          {contact && (
            <ul className="mt-2 grid gap-0.5 text-sm">
              {contact.phones.map((ph) => (
                <li key={ph.tel} className="flex items-center gap-1.5 tabular-nums">
                  <Phone className="size-3.5 text-gold-600" /> {ph.display}
                </li>
              ))}
              <li className="break-all text-muted">{contact.email}</li>
            </ul>
          )}
          <span className="mt-auto inline-flex items-center gap-1 pt-3 text-sm font-semibold text-gold-700 dark:text-gold-300">
            {profile ? "View profile" : "View role"} <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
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
        description="Managers who lead the consultancy, subject specialists who go deep in every discipline, and service leads who bring it together."
      >
        <nav aria-label="Jump to group" className="mt-2 flex flex-wrap gap-2">
          {groups.map((g) => (
            <a
              key={g.key}
              href={`#${g.key}`}
              className="rounded-full border border-line bg-card px-4 py-2 text-sm font-medium transition-[transform,border-color] duration-150 ease-out-strong hover:border-gold-400 active:scale-[0.97]"
            >
              {g.title} <span className="ml-1 text-muted">{positions.filter((p) => p.department === g.key).length}</span>
            </a>
          ))}
        </nav>
      </PageHero>

      {groups.map((g, gi) => {
        const list = positions.filter((p) => p.department === g.key);
        return (
          <section key={g.key} id={g.key} className={`scroll-mt-24 py-16 sm:py-20 ${gi % 2 === 1 ? "border-y border-line bg-subtle" : ""}`}>
            <div className="container-page">
              <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
                <div>
                  <p className="text-xs font-semibold tracking-[0.16em] text-gold-700 uppercase dark:text-gold-300">
                    {departments[g.key].letter}. {departments[g.key].name}
                  </p>
                  <h2 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">{g.title}</h2>
                  <p className="mt-2 max-w-2xl text-muted">{g.note}</p>
                </div>
                <span className="text-sm text-muted tabular-nums">{list.length} roles</span>
              </div>
              <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                {list.map((p, i) => (
                  <TeamCard key={p.slug} p={p} index={i} />
                ))}
              </div>
            </div>
          </section>
        );
      })}
    </>
  );
}
