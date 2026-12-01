import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Reveal } from "./reveal";

export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-3 text-xs font-semibold tracking-[0.16em] text-gold-700 uppercase dark:text-gold-300",
        className,
      )}
    >
      <span className="h-px w-8 bg-gold-500" aria-hidden />
      {children}
    </span>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  className,
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  align?: "left" | "center";
  className?: string;
}) {
  return (
    <Reveal className={cn("flex flex-col gap-4", align === "center" && "mx-auto items-center text-center", "max-w-3xl", className)}>
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      <h2 className="font-display text-3xl leading-tight font-semibold tracking-tight text-balance sm:text-4xl lg:text-5xl">
        {title}
      </h2>
      {description && <p className="text-lg leading-relaxed text-muted">{description}</p>}
    </Reveal>
  );
}

export function PageHero({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: ReactNode;
  description: ReactNode;
  children?: ReactNode;
}) {
  return (
    <section className="relative overflow-hidden border-b border-line pt-28 pb-14 sm:pt-36 sm:pb-20">
      <div className="container-page relative">
        <Reveal className="flex max-w-3xl flex-col gap-5">
          <Eyebrow>{eyebrow}</Eyebrow>
          <h1 className="font-display text-[2.25rem] leading-[1.08] font-semibold text-balance sm:text-5xl lg:text-6xl">
            {title}
          </h1>
          <p className="text-lg leading-relaxed text-muted sm:text-xl">{description}</p>
          {children}
        </Reveal>
      </div>
    </section>
  );
}
