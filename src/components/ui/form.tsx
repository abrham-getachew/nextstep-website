import type { ComponentProps, ReactNode } from "react";
import { CircleAlert, Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

const control =
  "w-full rounded-xl border bg-card px-4 text-base text-fg sm:text-[15px] placeholder:text-muted/70 transition-[border-color,box-shadow] outline-none focus:border-gold-500 focus:ring-4 focus:ring-gold-400/20 disabled:opacity-60";
const ok = "border-line hover:border-navy-300 dark:hover:border-navy-600";
const bad = "border-red-500/80 focus:border-red-500 focus:ring-red-500/15";

export function Field({
  id,
  label,
  error,
  hint,
  required,
  counter,
  valid,
  className,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
  counter?: { value: number; max: number; min?: number };
  valid?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="text-sm font-semibold">
          {label}
          {required ? (
            <span className="ml-0.5 text-gold-600" aria-hidden>
              *
            </span>
          ) : (
            <span className="ml-1.5 text-xs font-normal text-muted">(optional)</span>
          )}
        </label>
        {valid && !error && <Check className="size-4 text-emerald-500" aria-label="Looks good" />}
      </div>
      {children}
      <div className="flex min-h-5 items-start justify-between gap-3 text-xs">
        {error ? (
          <p id={`${id}-error`} role="alert" className="flex animate-fade-in items-center gap-1 font-medium text-red-600 dark:text-red-400">
            <CircleAlert className="size-3.5 shrink-0" />
            {error}
          </p>
        ) : hint ? (
          <p id={`${id}-hint`} className="text-muted">
            {hint}
          </p>
        ) : (
          <span />
        )}
        {counter && (
          <span
            className={cn(
              "shrink-0 tabular-nums",
              counter.value > counter.max || (counter.min && counter.value > 0 && counter.value < counter.min)
                ? "text-red-500"
                : "text-muted",
            )}
            aria-live="polite"
          >
            {counter.value.toLocaleString()}/{counter.max.toLocaleString()}
          </span>
        )}
      </div>
    </div>
  );
}

export function describedBy(id: string, error?: string, hint?: string) {
  return error ? `${id}-error` : hint ? `${id}-hint` : undefined;
}

export function Input({ invalid, className, ...props }: ComponentProps<"input"> & { invalid?: boolean }) {
  return <input aria-invalid={invalid || undefined} className={cn(control, "h-12", invalid ? bad : ok, className)} {...props} />;
}

export function Textarea({ invalid, className, ...props }: ComponentProps<"textarea"> & { invalid?: boolean }) {
  return (
    <textarea
      aria-invalid={invalid || undefined}
      className={cn(control, "min-h-36 resize-y py-3 leading-relaxed", invalid ? bad : ok, className)}
      {...props}
    />
  );
}

export function Select({ invalid, className, children, ...props }: ComponentProps<"select"> & { invalid?: boolean }) {
  return (
    <div className="relative">
      <select
        aria-invalid={invalid || undefined}
        className={cn(control, "h-12 appearance-none pr-10", invalid ? bad : ok, className)}
        {...props}
      >
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-muted" />
    </div>
  );
}

export function Checkbox({
  id,
  label,
  error,
  ...props
}: ComponentProps<"input"> & { id: string; label: ReactNode; error?: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed">
        <input
          id={id}
          type="checkbox"
          aria-invalid={!!error || undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className="mt-0.5 size-5 shrink-0 cursor-pointer rounded-md accent-navy-800 dark:accent-gold-400"
          {...props}
        />
        <span className="text-muted">{label}</span>
      </label>
      {error && (
        <p id={`${id}-error`} role="alert" className="ml-8 flex animate-fade-in items-center gap-1 text-xs font-medium text-red-600 dark:text-red-400">
          <CircleAlert className="size-3.5" />
          {error}
        </p>
      )}
    </div>
  );
}

/** Invisible honeypot input. Bots fill it, humans never see it. */
export function Honeypot(props: ComponentProps<"input">) {
  return (
    <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
      <label>
        Website
        <input type="text" tabIndex={-1} autoComplete="off" {...props} />
      </label>
    </div>
  );
}
