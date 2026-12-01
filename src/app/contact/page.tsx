import type { Metadata } from "next";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { ContactForm } from "@/components/forms/contact-form";
import { PageHero } from "@/components/ui/section";
import { company, subjects } from "@/lib/data";
import { SERVICE_OPTIONS } from "@/lib/validations";

export const metadata: Metadata = {
  title: "Contact & consultation",
  description: "Request a consultation with Nextstep Education Consultancy. We reply within two working days.",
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

type Props = { searchParams: Promise<{ service?: string; subject?: string }> };

export default async function ContactPage({ searchParams }: Props) {
  const sp = await searchParams;
  // Only accept known values from the URL; ignore anything else.
  const defaultService = SERVICE_OPTIONS.some((o) => o.value === sp.service) ? sp.service : undefined;
  const defaultSubject = subjects.some((s) => s.name === sp.subject) ? sp.subject : undefined;

  const info = [
    { icon: MapPin, label: "Visit us", value: company.address },
    { icon: Mail, label: "Email", value: company.email, href: `mailto:${company.email}` },
    { icon: Phone, label: "Call", value: company.phone, href: `tel:${company.phone.replace(/\s/g, "")}` },
    { icon: Clock, label: "Office hours", value: company.hours },
  ];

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
              {info.map(({ icon: Icon, label, value, href }) => (
                <li key={label} className="flex items-start gap-4 rounded-lg border border-line bg-card p-5">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-navy-900 text-gold-300 dark:bg-gold-400 dark:text-navy-950">
                    <Icon className="size-4" />
                  </span>
                  <div>
                    <p className="text-xs font-bold tracking-widest text-muted uppercase">{label}</p>
                    {href ? (
                      <a href={href} className="mt-0.5 block font-medium hover:text-gold-600">
                        {value}
                      </a>
                    ) : (
                      <p className="mt-0.5 font-medium">{value}</p>
                    )}
                  </div>
                </li>
              ))}
            </ul>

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
