import type { Metadata } from "next";
import Image from "next/image";
import { Eye, HeartHandshake, Lightbulb, ShieldCheck, Target, Users } from "lucide-react";
import { OrgChart } from "@/components/org-chart";
import { Reveal } from "@/components/ui/reveal";
import { PageHero, SectionHeading } from "@/components/ui/section";
import { company } from "@/lib/data";
import { managerOf } from "@/lib/content";
import { getContent } from "@/lib/server/content";

export const metadata: Metadata = {
  title: "About us",
  description: `Learn about ${company.name}, our mission, values and leadership structure.`,
  alternates: { canonical: "/about" },
};

const values = [
  { icon: ShieldCheck, title: "Quality", text: "Every deliverable passes a structured quality-assurance review." },
  { icon: Lightbulb, title: "Evidence", text: "Recommendations grounded in research and classroom data." },
  { icon: HeartHandshake, title: "Integrity", text: "Honest advice, transparent pricing, and ethical practice." },
  { icon: Users, title: "Inclusion", text: "Education that works for every learner, in every language." },
];

export default async function AboutPage() {
  const manager = managerOf(await getContent());
  return (
    <>
      <PageHero
        eyebrow="About us"
        title={
          <>
            Guiding Ethiopia&apos;s schools to their <span className="text-gold-600">next step.</span>
          </>
        }
        description="We bring together education leaders, subject specialists and professional service teams to help institutions improve teaching, learning and outcomes."
      />

      <section className="py-24">
        <div className="container-page grid items-center gap-14 lg:grid-cols-2">
          <Reveal className="relative">
            <div className="relative overflow-hidden rounded-xl border border-line bg-white">
              <Image
                src="/logo-original.jpg"
                alt="Nextstep Education Consultancy logo: Your future, our guidance"
                width={664}
                height={364}
                className="h-auto w-full"
                priority
              />
            </div>
          </Reveal>
          <div className="grid gap-6">
            <Reveal className="rounded-3xl border border-line bg-card p-8">
              <Target className="size-8 text-gold-600" />
              <h2 className="mt-4 font-display text-2xl font-semibold">Our mission</h2>
              <p className="mt-3 leading-relaxed text-muted">
                To provide professional, subject-specific education consultancy, from curriculum and assessment to teacher
                development and research, that measurably improves teaching and learning in line with the Ethiopian
                education context.
              </p>
            </Reveal>
            <Reveal delay={0.1} className="rounded-3xl border border-line bg-card p-8">
              <Eye className="size-8 text-gold-600" />
              <h2 className="mt-4 font-display text-2xl font-semibold">Our vision</h2>
              <p className="mt-3 leading-relaxed text-muted">
                To be Ethiopia&apos;s most trusted partner for quality education, where every learner is guided toward a
                brighter future.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="border-y border-line bg-subtle py-24">
        <div className="container-page">
          <SectionHeading eyebrow="Our values" title="What guides every engagement." align="center" />
          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((v, i) => {
              const Icon = v.icon;
              return (
                <Reveal key={v.title} delay={i * 0.08} className="rounded-3xl border border-line bg-card p-7">
                  <span className="grid size-12 place-items-center rounded-xl bg-navy-900 text-gold-300 dark:bg-gold-400 dark:text-navy-950">
                    <Icon className="size-5" />
                  </span>
                  <h3 className="mt-5 text-lg font-semibold">{v.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{v.text}</p>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-24">
        <div className="container-page">
          <SectionHeading
            eyebrow="Leadership structure"
            title="Management and leadership department."
            description="Seven leadership roles provide strategy, academic oversight, quality assurance, research and sound administration."
          />
          <div className="mt-14">
            <OrgChart manager={manager} />
          </div>
        </div>
      </section>
    </>
  );
}
