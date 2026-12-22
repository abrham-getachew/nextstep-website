import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowDown, ArrowLeft, ArrowRight, CircleCheck, GraduationCap, Quote, Star, Users } from "lucide-react";
import { ManagerContact } from "@/components/manager-contact";
import { ContactForm } from "@/components/forms/contact-form";
import { ReviewForm } from "@/components/review-form";
import { ButtonLink } from "@/components/ui/button";
import { Counter, Reveal } from "@/components/ui/reveal";
import { Eyebrow } from "@/components/ui/section";
import { departments, getPosition } from "@/lib/data";
import { managerOf } from "@/lib/content";
import { ratingSummary } from "@/lib/reviews";
import { getContent } from "@/lib/server/content";
import { getReviews } from "@/lib/server/reviews";

async function findProfile(slug: string) {
  return (await getContent()).profiles.find((p) => p.slug === slug);
}

type Props = { params: Promise<{ person: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { person } = await params;
  const profile = await findProfile(person);
  const role = profile && getPosition(profile.positionSlug);
  if (!profile || !role) return { title: "Profile not found" };
  return {
    title: `${profile.name}, ${role.title}`,
    description: profile.bio[0],
    alternates: { canonical: `/consultants/${profile.slug}` },
    openGraph: profile.photo ? { images: [profile.photo] } : undefined,
  };
}

export default async function ProfilePage({ params }: Props) {
  const { person } = await params;
  const profile = await findProfile(person);
  const role = profile && getPosition(profile.positionSlug);
  if (!profile || !role) notFound();

  const manager = managerOf(await getContent());
  const allReviews = await getReviews();
  const reviews = allReviews.filter((r) => r.consultantSlug === profile.slug && !r.hidden).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const rating = ratingSummary(allReviews, profile.slug);
  const consults = profile.stats?.consultations;
  // Subject consultants take consultation requests; management staff are reached through the office.
  const takesRequests = !!profile.subject;
  const photo = profile.photo ? { src: profile.photo } : undefined;
  const first = profile.name.split(" ")[0];

  return (
    <>
      <section className="border-b border-line pt-28 pb-14 sm:pt-36 sm:pb-20">
        <div className="container-page">
          <Link href="/consultants" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-fg">
            <ArrowLeft className="size-4" /> Consultants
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
              {(rating.count > 0 || consults != null) && (
                <dl className="grid max-w-md grid-cols-2 gap-3">
                  <div className="rounded-2xl border border-line bg-card p-4 sm:p-5">
                    <dt className="text-sm text-muted">Client rating</dt>
                    {rating.count > 0 ? (
                      <>
                        <dd className="mt-1 flex items-baseline gap-1.5">
                          <span className="font-display text-3xl font-semibold sm:text-4xl">
                            <Counter value={rating.average} decimals={1} />
                          </span>
                          <span className="text-sm text-muted">/ 5</span>
                        </dd>
                        <dd className="mt-2 flex items-center gap-0.5" aria-label={`${rating.average} out of 5 stars`}>
                          {[1, 2, 3, 4, 5].map((n) => (
                            <Star key={n} className={`size-4 ${n <= Math.round(rating.average) ? "fill-gold-400 text-gold-400" : "text-line"}`} aria-hidden />
                          ))}
                          <a href="#reviews" className="ml-1.5 text-xs text-muted tabular-nums underline-offset-2 hover:underline">
                            {rating.count} review{rating.count === 1 ? "" : "s"}
                          </a>
                        </dd>
                      </>
                    ) : (
                      <dd className="mt-2 text-sm text-muted">
                        No reviews yet.{" "}
                        <a href="#reviews" className="font-semibold text-gold-700 dark:text-gold-300">
                          Be the first
                        </a>
                      </dd>
                    )}
                  </div>
                  {consults != null && (
                    <div className="rounded-2xl border border-line bg-card p-4 sm:p-5">
                      <dt className="text-sm text-muted">Consultations given</dt>
                      <dd className="mt-1 font-display text-3xl font-semibold sm:text-4xl">
                        <Counter value={Math.max(consults, rating.count)} suffix={consults > 0 ? "+" : ""} />
                      </dd>
                      <dd className="mt-2 text-xs text-muted">Schools, teachers, parents and students</dd>
                    </div>
                  )}
                </dl>
              )}
              <div className="grid max-w-2xl gap-3 text-lg leading-relaxed text-muted">
                {profile.bio.map((para) => (
                  <p key={para}>{para}</p>
                ))}
              </div>
              <div className="flex flex-wrap gap-3 pt-2">
                {takesRequests ? (
                  <ButtonLink href="#request" variant="gold" size="lg">
                    Request a consultation <ArrowDown className="size-4" />
                  </ButtonLink>
                ) : (
                  <ButtonLink href="/contact" variant="gold" size="lg">
                    Contact our office <ArrowRight className="size-4" />
                  </ButtonLink>
                )}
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
            {!!profile.qualifications?.length && (
              <Reveal delay={0.06} className="rounded-3xl border border-line bg-card p-7 sm:p-9">
                <h2 className="flex items-center gap-2 font-display text-2xl font-semibold">
                  <GraduationCap className="size-5 text-gold-600" /> Qualifications
                </h2>
                <ul className="mt-5 grid gap-3 text-sm leading-relaxed">
                  {profile.qualifications.map((q) => (
                    <li key={q} className="flex gap-3">
                      <span className="mt-2 size-1.5 shrink-0 rounded-full bg-gold-500" />
                      {q}
                    </li>
                  ))}
                </ul>
              </Reveal>
            )}
            {profile.worksWith.length > 0 && (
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
            )}
            <Reveal delay={0.1} className="rounded-3xl bg-navy-900 p-7 text-white sm:p-9">
              <h2 className="font-display text-xl font-semibold">Prefer to talk first?</h2>
              <ManagerContact manager={manager} tone="dark" className="mt-4" />
            </Reveal>
          </div>
        </div>
      </section>

      <section id="reviews" className="scroll-mt-24 border-t border-line py-16 sm:py-20">
        <div className="container-page grid gap-8 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <h2 className="flex flex-wrap items-baseline gap-x-3 font-display text-2xl font-semibold sm:text-3xl">
              Client reviews
              {rating.count > 0 && (
                <span className="flex items-center gap-1 text-base font-medium text-muted">
                  <Star className="size-4 fill-gold-400 text-gold-400" aria-hidden /> {rating.average.toFixed(1)} · {rating.count} review{rating.count === 1 ? "" : "s"}
                </span>
              )}
            </h2>
            {reviews.length === 0 ? (
              <p className="mt-4 rounded-3xl border border-dashed border-line p-8 text-center text-muted">No reviews yet. Clients of {first} can leave the first one.</p>
            ) : (
              <ul className="mt-6 grid gap-4">
                {reviews.map((r) => (
                  <li key={r.id} className="rounded-3xl border border-line bg-card p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="flex items-center gap-0.5" aria-label={`${r.rating} out of 5 stars`}>
                        {[1, 2, 3, 4, 5].map((n) => (
                          <Star key={n} className={`size-4 ${n <= r.rating ? "fill-gold-400 text-gold-400" : "text-line"}`} aria-hidden />
                        ))}
                      </span>
                      <time dateTime={r.createdAt} className="text-xs text-muted">
                        {new Date(r.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                      </time>
                    </div>
                    <p className="mt-3 flex gap-2 leading-relaxed">
                      <Quote className="mt-1 size-4 shrink-0 text-gold-600" aria-hidden />
                      <span className="whitespace-pre-line">{r.comment}</span>
                    </p>
                    <p className="mt-3 text-sm font-semibold">
                      {r.name} <span className="font-normal text-muted">· Verified client</span>
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="lg:sticky lg:top-28 lg:self-start">
            <ReviewForm consultantSlug={profile.slug} consultantName={profile.name} />
          </div>
        </div>
      </section>

      {takesRequests && (
        <section id="request" className="scroll-mt-24 border-t border-line bg-subtle py-16 sm:py-20">
          <div className="container-page max-w-4xl">
            <ContactForm defaultService="subject-consultancy" defaultSubject={profile.subject} consultant={profile.name} managerName={manager.name} />
          </div>
        </section>
      )}
    </>
  );
}
