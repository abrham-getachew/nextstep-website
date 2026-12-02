import { Mail, MessageCircle, Phone, Send } from "lucide-react";
import type { PersonContact } from "@/lib/data";
import { cn } from "@/lib/utils";

type Props = {
  contact: PersonContact;
  /** Who is being contacted, used in the pre-filled WhatsApp / email text. */
  name?: string;
  subject?: string;
  tone?: "light" | "dark";
  /** Show every phone number as text under the buttons. */
  showNumbers?: boolean;
  /** "grid" keeps two equal columns at every width (for narrow sidebars). */
  layout?: "auto" | "grid";
  className?: string;
};

/** Call, WhatsApp, Telegram and email buttons for a person. */
export function DirectContact({ contact, name, subject, tone = "light", showNumbers = true, layout = "auto", className }: Props) {
  const greeting = name ? `Hello ${name.split(" ")[0]}` : "Hello Nextstep";
  const about = subject ? ` I would like a ${subject.toLowerCase()} consultation.` : " I would like a consultation.";
  const text = `${greeting},${about}`;
  const mailSubject = subject ? `${subject} consultation request` : "Consultation request";

  const items = [
    { key: "call", label: "Call", icon: Phone, href: `tel:${contact.phones[0]?.tel}`, show: contact.phones.length > 0 },
    {
      key: "whatsapp",
      label: "WhatsApp",
      icon: MessageCircle,
      href: `https://wa.me/${contact.whatsapp}?text=${encodeURIComponent(text)}`,
      show: !!contact.whatsapp,
      external: true,
    },
    { key: "telegram", label: "Telegram", icon: Send, href: contact.telegram ?? "", show: !!contact.telegram, external: true },
    {
      key: "email",
      label: "Email",
      icon: Mail,
      href: `mailto:${contact.email}?subject=${encodeURIComponent(mailSubject)}&body=${encodeURIComponent(text)}`,
      show: !!contact.email,
    },
  ].filter((i) => i.show);

  const dark = tone === "dark";

  return (
    <div className={cn("grid gap-3", className)}>
      <ul className={cn("grid grid-cols-2 gap-2", layout === "auto" && "sm:flex sm:flex-wrap")} aria-label={name ? `Contact ${name}` : "Contact us"}>
        {items.map(({ key, label, icon: Icon, href, external }) => (
          <li key={key}>
            <a
              href={href}
              {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className={cn(
                "inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border px-4 text-sm font-semibold whitespace-nowrap transition-[transform,border-color,background-color] duration-150 ease-out-strong active:scale-[0.97]",
                layout === "auto" && "sm:w-auto",
                dark ? "border-white/15 text-white hover:border-gold-400 hover:bg-white/5" : "border-line bg-card hover:border-gold-400",
              )}
            >
              <Icon className={cn("size-4", dark ? "text-gold-400" : "text-gold-600")} />
              {label}
            </a>
          </li>
        ))}
      </ul>
      {showNumbers && (
        <ul className={cn("grid gap-1 text-sm", dark ? "text-white/75" : "text-muted")}>
          {contact.phones.map((p) => (
            <li key={p.tel}>
              <a href={`tel:${p.tel}`} className={cn("inline-flex items-center gap-2 tabular-nums", dark ? "hover:text-white" : "hover:text-fg")}>
                <Phone className="size-3.5" /> {p.display}
              </a>
            </li>
          ))}
          <li>
            <a href={`mailto:${contact.email}`} className={cn("inline-flex items-center gap-2 break-all", dark ? "hover:text-white" : "hover:text-fg")}>
              <Mail className="size-3.5" /> {contact.email}
            </a>
          </li>
        </ul>
      )}
    </div>
  );
}
