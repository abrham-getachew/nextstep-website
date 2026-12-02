import Link from "next/link";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { company as brand, services } from "@/lib/data";
import { activeSocials } from "@/lib/content";
import { getContent } from "@/lib/server/content";
import { NewsletterForm } from "./forms/newsletter-form";
import { LogoMark } from "./logo";
import { navLinks } from "@/lib/nav";
import { SocialLinks } from "./social-links";

export async function SiteFooter() {
  const content = await getContent();
  const company = { ...brand, ...content.contact };
  return (
    <footer className="no-print relative overflow-hidden bg-navy-950 text-white">
      <div className="container-page relative py-16">
        <div className="flex flex-col justify-between gap-8 border-b border-white/10 pb-12 lg:flex-row lg:items-end">
          <div className="max-w-lg">
            <h2 className="font-display text-3xl font-semibold">Stay a step ahead.</h2>
            <p className="mt-2 text-white/60">
              Occasional insights on curriculum, assessment and teacher development in Ethiopia. No spam, unsubscribe anytime.
            </p>
          </div>
          <NewsletterForm />
        </div>

        <div className="grid gap-10 pt-12 sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <LogoMark className="size-12" />
              <div>
                <p className="font-display text-xl font-bold">
                  Next<span className="text-gold-400">Step</span>
                </p>
                <p className="text-xs tracking-widest text-white/50 uppercase">Education Consultancy</p>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-white/60">{company.tagline} Professional education consultancy for schools, institutions and partners across Ethiopia.</p>
          </div>

          <div>
            <h3 className="text-sm font-semibold tracking-wider text-gold-300 uppercase">Explore</h3>
            <ul className="mt-4 grid gap-2.5 text-sm text-white/70">
              {navLinks.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="transition hover:text-white">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold tracking-wider text-gold-300 uppercase">Services</h3>
            <ul className="mt-4 grid gap-2.5 text-sm text-white/70">
              {services.slice(0, 6).map((s) => (
                <li key={s.slug}>
                  <Link href={`/services#${s.slug}`} className="capitalize transition hover:text-white">
                    {s.name.split(" and ")[0]}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold tracking-wider text-gold-300 uppercase">Contact</h3>
            <ul className="mt-4 grid gap-3 text-sm text-white/70">
              <li className="flex gap-3">
                <MapPin className="mt-0.5 size-4 shrink-0 text-gold-400" />
                <a href={company.mapUrl} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                  {company.address} <span className="text-white/50">({company.addressLocal})</span>
                </a>
              </li>
              <li className="flex gap-3">
                <Mail className="mt-0.5 size-4 shrink-0 text-gold-400" />
                <a href={`mailto:${company.email}`} className="break-all hover:text-white">
                  {company.email}
                </a>
              </li>
              <li className="flex gap-3">
                <Phone className="mt-0.5 size-4 shrink-0 text-gold-400" />
                <span className="flex flex-col gap-1">
                  {company.phones.map((p) => (
                    <a key={p.tel} href={`tel:${p.tel}`} className="tabular-nums hover:text-white">
                      {p.display}
                    </a>
                  ))}
                </span>
              </li>
              <li className="flex gap-3">
                <Clock className="mt-0.5 size-4 shrink-0 text-gold-400" /> {company.hours}
              </li>
            </ul>
            <SocialLinks socials={activeSocials(content)} tone="dark" className="mt-5" />
          </div>
        </div>

        <div className="mt-12 flex flex-col justify-between gap-3 border-t border-white/10 pt-6 text-xs text-white/40 sm:flex-row">
          <p>© {new Date().getFullYear()} {company.name}. All rights reserved.</p>
          <p>Your future, our guidance.</p>
        </div>
      </div>
    </footer>
  );
}
