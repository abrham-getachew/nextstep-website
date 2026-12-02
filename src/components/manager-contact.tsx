import { Mail, Phone } from "lucide-react";
import { managerContact } from "@/lib/data";
import { cn } from "@/lib/utils";

/** Every request goes through the Managing Director, so this is the only contact shown for specialists. */
export function ManagerContact({ tone = "light", className }: { tone?: "light" | "dark"; className?: string }) {
  const dark = tone === "dark";
  return (
    <div className={cn("text-sm", className)}>
      <p className={dark ? "text-white/75" : "text-muted"}>
        All requests are arranged by our {managerContact.title.split(" /")[0]},{" "}
        <span className={cn("font-semibold", dark ? "text-white" : "text-fg")}>{managerContact.name}</span>.
      </p>
      <ul className={cn("mt-3 grid gap-1.5", dark ? "text-white/80" : "text-fg")}>
        {managerContact.phones.map((p) => (
          <li key={p.tel}>
            <a href={`tel:${p.tel}`} className="inline-flex items-center gap-2 tabular-nums hover:underline">
              <Phone className={cn("size-4", dark ? "text-gold-400" : "text-gold-600")} /> {p.display}
            </a>
          </li>
        ))}
        <li>
          <a href={`mailto:${managerContact.email}`} className="inline-flex items-center gap-2 break-all hover:underline">
            <Mail className={cn("size-4", dark ? "text-gold-400" : "text-gold-600")} /> {managerContact.email}
          </a>
        </li>
      </ul>
    </div>
  );
}
