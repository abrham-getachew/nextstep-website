import type { Metadata } from "next";
import { Clock, Mail, MapPin, Navigation, Phone, UserRound, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { ContactForm } from "@/components/forms/contact-form";
import { PageHero } from "@/components/ui/section";
import { SocialLinks } from "@/components/social-links";
import { subjects } from "@/lib/data";
import { activeSocials, managerOf } from "@/lib/content";
import { getContent } from "@/lib/server/content";
import { SERVICE_OPTIONS } from "@/lib/validations";

export const metadata: Metadata = {
  title: "Contact & consultation",
  description: "Request a consultation with Nextstep Education Consultancy. We reply within two working days.",
  alternates: { canonical: "/contact" },
};

const faqs = [
  {
    q: "Who do you work with?",
    a: "Schools, universities and colleges, woreda, zonal and regional education offices, NGOs and development partners, and private education providers.",
  },
  {
    q: "How quickly will you respond?",
    a: "A consultant reviews every request and replies within two working days, usually with a short scoping call.",
  },
  {
    q: "Can you work outside Addis Ababa?",
    a: "Yes. Our consultants travel for classroom observation, training and fieldwork, and we can deliver many services remotely.",
  },
  {
    q: "Do you offer services in local languages?",
    a: "Yes. We have dedicated Amharic, Afaan Oromo and Mother Tongue education consultants.",
  },
];

function InfoCard({ icon: Icon, label, children }: { icon: LucideIcon; label: string; children: ReactNode }) {
  return (
    <li className="flex items-start gap-4 rounded-2xl border border-line bg-card p-5">
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-navy-900 text-gold-300 dark:bg-gold-400 dark:text-navy-950">
        <Icon className="size-4" />
      </span>
      <div className="min-w-0">
        <p className="mb-1 text-xs font-bold tracking-widest text-muted uppercase">{label}</p>
        {children}
      </div>
    </li>
  );
}

type Props = { searchParams: Promise<{ service?: string; subject?: string }> };

export default async function ContactPage({ searchParams }: Props) {
  const sp = await searchParams;
  // Only accept known values from the URL; ignore anything else.
  const defaultService = SERVICE_OPTIONS.some((o) => o.value === sp.service) ? sp.service : undefined;
  const defaultSubject = subjects.some((s) => s.name === sp.subject) ? sp.subject : undefined;
  const content = await getContent();
  const company = content.contact;
  const managerContact = managerOf(content);
  const socials = activeSocials(content);

  return (
    <>
      <PageHero
        eyebrow="Contact"
        title={
          <>
            Let&apos;s plan your <span className="text-gold-600">next step.</span>
          </>
        }
        description="Tell us about your school, program or project and we'll match you with the right consultant."
      />
      <section className="py-16 sm:py-20">
        <div className="container-page grid gap-10 lg:grid-cols-[1fr_22rem]">
          <ContactForm defaultService={defaultService} defaultSubject={defaultSubject} />

          <aside className="flex flex-col gap-6">
            <ul className="grid gap-3">
              <InfoCard icon={MapPin} label="Visit us">
                <p className="font-medium">{company.address}</p>
                <p className="text-sm text-muted">{company.addressLocal}</p>
                <a
                  href={company.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-flex items-center gap-1 text-sm font-semibold text-gold-700 hover:underline dark:text-gold-300"
                >
                  <Navigation className="size-3.5" /> Get directions
                </a>
              </InfoCard>
              <InfoCard icon={Phone} label="Call">
                {company.phones.map((p) => (
                  <a key={p.tel} href={`tel:${p.tel}`} className="block font-medium tabular-nums hover:text-gold-600">
                    {p.display}
                  </a>
                ))}
              </InfoCard>
              <InfoCard icon={Mail} label="Email">
                <a href={`mailto:${company.email}`} className="block font-medium break-all hover:text-gold-600">
                  {company.email}
                </a>
              </InfoCard>
              <InfoCard icon={Clock} label="Office hours">
                <p className="font-medium">{company.hours}</p>
              </InfoCard>
              {managerContact.name && (
                <InfoCard icon={UserRound} label={managerContact.title}>
                  <p className="font-semibold">{managerContact.name}</p>
                  {managerContact.phones.map((p) => (
                    <a key={p.tel} href={`tel:${p.tel}`} className="block text-sm tabular-nums hover:text-gold-600">
                      {p.display}
                    </a>
                  ))}
                  <a href={`mailto:${managerContact.email}`} className="block text-sm break-all hover:text-gold-600">
                    {managerContact.email}
                  </a>
                </InfoCard>
              )}
            </ul>

            {socials.length > 0 && (
              <div>
                <h2 className="mb-3 font-display text-xl font-semibold">Follow and message us</h2>
                <SocialLinks socials={socials} />
              </div>
            )}

            <div>
              <h2 className="mb-3 font-display text-xl font-semibold">Frequently asked</h2>
              <div className="grid gap-2">
                {faqs.map((f) => (
                  <details key={f.q} className="group rounded-lg border border-line bg-card p-4 open:border-gold-400/60">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold [&::-webkit-details-marker]:hidden">
                      {f.q}
                      <span className="grid size-6 shrink-0 place-items-center rounded-full bg-subtle text-xs transition group-open:rotate-45">+</span>
                    </summary>
                    <p className="mt-3 text-sm leading-relaxed text-muted">{f.a}</p>
                  </details>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
