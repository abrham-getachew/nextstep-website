import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={cn("size-10", className)} aria-hidden>
      <circle cx="24" cy="24" r="23" className="fill-navy-900 dark:fill-navy-800" />
      <circle cx="24" cy="24" r="20" fill="none" strokeWidth="1.2" className="stroke-gold-400" />
      {/* steps */}
      <path d="M11 35h6v-4h6v-4h6v-4h4v12H11z" className="fill-white/90" />
      {/* rising arrow */}
      <path d="M12 30 L21 23 L26 26 L35 15" fill="none" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" className="stroke-gold-400" />
      <path d="M30 14.5 L36 14 L35.5 20" fill="none" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" className="stroke-gold-400" />
      {/* graduation cap */}
      <path d="M17 13.5 L23 11 L29 13.5 L23 16 Z" className="fill-gold-300" />
      <path d="M19.5 14.7v2.3c2 1.3 5 1.3 7 0v-2.3" fill="none" strokeWidth="1.2" className="stroke-gold-300" />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <LogoMark />
      <span className="flex flex-col leading-none">
        <span className="font-display text-xl font-bold tracking-tight">
          Next<span className="text-gold-600">Step</span>
        </span>
        <span className="mt-1 text-[10px] font-semibold tracking-[0.18em] text-muted uppercase">Education Consultancy</span>
      </span>
    </span>
  );
}
