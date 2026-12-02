import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowDown, ArrowLeft, CircleCheck, FileText, Users } from "lucide-react";
import { DirectContact } from "@/components/direct-contact";
import { ContactForm } from "@/components/forms/contact-form";
import { ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/ui/reveal";
import { Eyebrow } from "@/components/ui/section";
import { consultantPhotos, consultantProfiles, departments, getPosition, getProfile } from "@/lib/data";

type Props = { params: Promise<{ person: string }> };

export function generateStaticParams() {
  return consultantProfiles.map((p) => ({ person: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { person } = await params;
  const profile = getProfile(person);
  const role = profile && getPosition(profile.positionSlug);
  if (!profile || !role) return { title: "Profile not found" };
  return {
    title: `${profile.name}, ${role.title}`,
    description: profile.bio[0],
    openGraph: consultantPhotos[role.slug] ? { images: [consultantPhotos[role.slug].src] } : undefined,
  };
}

export default async function ProfilePage({ params }: Props) {
  const { person } = await params;
  const profile = getProfile(person);
  const role = profile && getPosition(profile.positionSlug);
  if (!profile || !role) notFound();

  const photo = consultantPhotos[role.slug];
  const first = profile.name.split(" ")[0];

  return (
    <>
      <section className="border-b border-line pt-28 pb-14 sm:pt-36 sm:pb-20">
        <div className="container-page">
          <Link href="/team" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-fg">
            <ArrowLeft className="size-4" /> Our team
          </Link>

          <div className="mt-8 grid items-start gap-10 md:grid-cols-[minmax(0,18rem)_1fr] lg:grid-cols-[minmax(0,22rem)_1fr] lg:gap-16">
            <Reveal className="mx-auto w-full max-w-xs md:max-w-none">
              <div className="relative aspect-[4/5] overflow-hidden rounded-3xl border border-line bg-subtle shadow-lg shadow-navy-950/5">
                {photo ? (
                  <Image src={photo.src} alt={`${profile.name}, ${role.title}`} fill priority sizes="(min-width: 768px) 22rem, 80vw" className="object-cover object-top" />
                ) : (
                  <div className="grid h-full place-items-center">
                    <role.icon className="size-16 text-navy-700 dark:text-gold-300" />
                  </div>
                )}
              </div>
            </Reveal>

            <Reveal delay={0.06} className="flex flex-col gap-5">
              <Eyebrow>{departments[role.department].name}</Eyebrow>
              <div>
                <h1 className="font-display text-4xl leading-tight font-semibold text-balance sm:text-5xl lg:text-6xl">{profile.name}</h1>
                <p className="mt-2 text-lg font-medium text-gold-700 dark:text-gold-300">
                  {[...(profile.alsoHolds ?? []).map((s) => getPosition(s)?.title), role.title].filter(Boolean).join(" · ")}
                </p>
              </div>
              <div className="grid max-w-2xl gap-3 text-lg leading-relaxed text-muted">
                {profile.bio.map((para) => (
                  <p key={para}>{para}</p>
                ))}
              </div>
              <div className="flex flex-wrap gap-3 pt-2">
                <ButtonLink href="#request" variant="gold" size="lg">
                  Request a consultation <ArrowDown className="size-4" />
                </ButtonLink>
              </div>
              <div className="rounded-2xl border border-line bg-card p-5">
                <p className="mb-3 text-sm font-semibold">Message or call {first} directly</p>
                <DirectContact contact={profile.contact} name={profile.name} subject={profile.subject} />
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-20">
        <div className="container-page grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <Reveal className="rounded-3xl border border-line bg-card p-7 sm:p-9">
            <h2 className="font-display text-2xl font-semibold">How {first} can help</h2>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {profile.helpsWith.map((h) => (
                <li key={h} className="flex gap-3 text-sm leading-relaxed">
                  <CircleCheck className="mt-0.5 size-4 shrink-0 text-gold-600" />
                  {h}
                </li>
              ))}
            </ul>
          </Reveal>
          <div className="grid gap-6">
            <Reveal delay={0.06} className="rounded-3xl border border-line bg-card p-7 sm:p-9">
              <h2 className="flex items-center gap-2 font-display text-2xl font-semibold">
                <Users className="size-5 text-gold-600" /> Works with
              </h2>
              <ul className="mt-5 flex flex-wrap gap-2">
                {profile.worksWith.map((w) => (
                  <li key={w} className="rounded-full border border-line bg-subtle px-3.5 py-1.5 text-sm">
                    {w}
                  </li>
                ))}
              </ul>
            </Reveal>
            <Reveal delay={0.1} className="rounded-3xl bg-navy-900 p-7 text-white sm:p-9">
              <h2 className="font-display text-xl font-semibold">Prefer to talk first?</h2>
              <DirectContact contact={profile.contact} name={profile.name} subject={profile.subject} tone="dark" className="mt-4" />
              <Link href={`/careers/${role.slug}`} className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-gold-300 hover:text-gold-200">
                <FileText className="size-4" /> Role description
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      <section id="request" className="scroll-mt-24 border-t border-line bg-subtle py-16 sm:py-20">
        <div className="container-page max-w-4xl">
          <ContactForm defaultService="subject-consultancy" defaultSubject={profile.subject} consultant={profile.name} />
        </div>
      </section>
    </>
  );
}
