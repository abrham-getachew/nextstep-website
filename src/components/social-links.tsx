import { Facebook, Linkedin, MessageCircle, Music2, Send, Youtube, type LucideIcon } from "lucide-react";
import type { SocialKey } from "@/lib/data";
import { cn } from "@/lib/utils";

const icons: Record<SocialKey, LucideIcon> = {
  facebook: Facebook,
  telegram: Send,
  whatsapp: MessageCircle,
  tiktok: Music2,
  linkedin: Linkedin,
  youtube: Youtube,
};

/** Social profile buttons. Renders nothing until at least one profile URL is set in data.ts. */
export function SocialLinks({
  socials: activeSocials,
  tone = "light",
  className,
}: {
  socials: { key: SocialKey; label: string; url: string }[];
  tone?: "light" | "dark";
  className?: string;
}) {
  if (activeSocials.length === 0) return null;
  return (
    <ul className={cn("flex flex-wrap gap-2", className)} aria-label="Social media">
      {activeSocials.map((s) => {
        const Icon = icons[s.key];
        return (
          <li key={s.key}>
            <a
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                "inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-sm font-medium transition-[transform,border-color,background-color] duration-150 ease-out-strong active:scale-[0.97]",
                tone === "dark"
                  ? "border-white/15 text-white/80 hover:border-gold-400 hover:text-white"
                  : "border-line bg-card hover:border-gold-400",
              )}
            >
              <Icon className={cn("size-4", tone === "dark" ? "text-gold-400" : "text-gold-600")} />
              {s.label}
            </a>
          </li>
        );
      })}
    </ul>
  );
}
