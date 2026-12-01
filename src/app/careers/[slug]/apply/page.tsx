import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Clock, FileText, ShieldCheck } from "lucide-react";
import { ApplicationForm } from "@/components/forms/application-form";
import { departments, getPosition, positions } from "@/lib/data";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return positions.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = getPosition(slug);
  return { title: p ? `Apply: ${p.title}` : "Position not found", robots: { index: false } };
}

export default async function ApplyPage({ params }: Props) {
  const { slug } = await params;
  const p = getPosition(slug);
  if (!p) notFound();

  return (
    <section className="relative pt-32 pb-24 sm:pt-40">
      <div className="container-page relative grid gap-10 lg:grid-cols-[1fr_20rem]">
        <div className="min-w-0">
          <Link href={`/careers/${p.slug}`} className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-fg">
            <ArrowLeft className="size-4" /> Back to job description
          </Link>
          <h1 className="mt-4 font-display text-3xl font-semibold text-balance sm:text-5xl">
            Apply: <span className="text-gold-600">{p.title}</span>
          </h1>
          <p className="mt-3 mb-10 text-muted">{departments[p.department].name} · Reports to {p.reportsTo}</p>
          {/* Only plain, serialisable props cross the server → client boundary. */}
          <ApplicationForm position={{ slug: p.slug, title: p.title, minYears: p.minYears, minDegree: p.minDegree }} />
        </div>

        <aside className="flex flex-col gap-4 lg:sticky lg:top-28 lg:self-start">
          <div className="rounded-3xl border border-line bg-card p-6">
            <h2 className="font-semibold">Minimum requirements</h2>
            <ul className="mt-3 grid gap-2 text-sm text-muted">
              <li>• {p.minDegree} or higher</li>
              <li>• {p.minYears}+ years of relevant experience</li>
              {p.qualifications.slice(0, 1).map((q) => (
                <li key={q}>• {q}</li>
              ))}
            </ul>
          </div>
          {[
            { icon: Clock, title: "About 8 minutes", text: "Your progress is saved automatically on this device." },
            { icon: FileText, title: "Have your CV ready", text: "PDF, DOC or DOCX, up to 5 MB." },
            { icon: ShieldCheck, title: "Your data is safe", text: "Used only for recruitment and never shared." },
          ].map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex gap-3 rounded-lg border border-line bg-card p-4">
              <Icon className="mt-0.5 size-5 shrink-0 text-gold-600" />
              <div>
                <p className="text-sm font-semibold">{title}</p>
                <p className="text-xs text-muted">{text}</p>
              </div>
            </div>
          ))}
        </aside>
      </div>
    </section>
  );
}
