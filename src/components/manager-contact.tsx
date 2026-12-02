import { Mail, Phone } from "lucide-react";
import type { ManagerInfo } from "@/lib/content";
import { cn } from "@/lib/utils";

/** Every request goes through the Managing Director, so this is the only contact shown for specialists. */
export function ManagerContact({ manager, tone = "light", className }: { manager: ManagerInfo; tone?: "light" | "dark"; className?: string }) {
  const dark = tone === "dark";
  return (
    <div className={cn("text-sm", className)}>
      <p className={dark ? "text-white/75" : "text-muted"}>
        All requests are arranged by our {manager.title.split(" /")[0]}
        {manager.name && (
          <>
            , <span className={cn("font-semibold", dark ? "text-white" : "text-fg")}>{manager.name}</span>
          </>
        )}
        .
      </p>
      <ul className={cn("mt-3 grid gap-1.5", dark ? "text-white/80" : "text-fg")}>
        {manager.phones.map((p) => (
          <li key={p.tel}>
            <a href={`tel:${p.tel}`} className="inline-flex items-center gap-2 tabular-nums hover:underline">
              <Phone className={cn("size-4", dark ? "text-gold-400" : "text-gold-600")} /> {p.display}
            </a>
          </li>
        ))}
        <li>
          <a href={`mailto:${manager.email}`} className="inline-flex items-center gap-2 break-all hover:underline">
            <Mail className={cn("size-4", dark ? "text-gold-400" : "text-gold-600")} /> {manager.email}
          </a>
        </li>
      </ul>
    </div>
  );
}
