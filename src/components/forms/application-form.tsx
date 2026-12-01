"use client";

import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight, Check, CircleCheck, Loader2, Pencil, RotateCcw, Save } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Controller, useForm, type FieldPath } from "react-hook-form";
import { toast } from "sonner";
import { submitApplication } from "@/app/actions";
import type { Degree } from "@/lib/data";
import { EASE_OUT } from "@/lib/motion";
import { cn, formatBytes, toISODate } from "@/lib/utils";
import {
  applicationCrossChecks,
  CV_MIME_TYPES,
  DEGREES,
  GENDERS,
  makeApplicationSchema,
  type ApplicationInput,
  type ApplicationOutput,
} from "@/lib/validations";
import { Button, buttonClasses } from "../ui/button";
import { Checkbox, describedBy, Field, Honeypot, Input, Select, Textarea } from "../ui/form";
import { FileDrop } from "./file-drop";

type Name = FieldPath<ApplicationInput>;

const STEPS: { title: string; description: string; fields: Name[] }[] = [
  { title: "Personal", description: "Tell us who you are", fields: ["firstName", "lastName", "email", "phone", "dateOfBirth", "gender", "city"] },
  { title: "Education", description: "Your highest qualification", fields: ["highestDegree", "fieldOfStudy", "institution", "graduationYear"] },
  { title: "Experience", description: "Your work history", fields: ["yearsExperience", "currentEmployer", "linkedin", "expectedSalary", "availableFrom"] },
  { title: "Documents", description: "CV and cover letter", fields: ["cv", "coverLetter"] },
  { title: "Review", description: "Check and submit", fields: ["declaration", "website"] },
];

const DRAFT_FIELDS = STEPS.flatMap((s) => s.fields).filter((f) => !["cv", "declaration", "website"].includes(f));

const defaults: Partial<ApplicationInput> = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  dateOfBirth: "",
  city: "",
  fieldOfStudy: "",
  institution: "",
  graduationYear: "",
  yearsExperience: "",
  currentEmployer: "",
  linkedin: "",
  expectedSalary: "",
  availableFrom: "",
  coverLetter: "",
  declaration: false,
  website: "",
};

export function ApplicationForm({ position }: { position: { slug: string; title: string; minYears: number; minDegree: Degree } }) {
  const req = useMemo(() => ({ minYears: position.minYears, minDegree: position.minDegree }), [position.minYears, position.minDegree]);
  const schema = useMemo(() => makeApplicationSchema(req), [req]);
  const draftKey = `nextstep:apply:${position.slug}`;

  const [step, setStep] = useState(0);
  const [dir, setDir] = useState<1 | -1>(1);
  const [maxStep, setMaxStep] = useState(0);
  const [restored, setRestored] = useState(false);
  const [savedAt, setSavedAt] = useState<Date | null>(null);
  const [done, setDone] = useState<{ reference: string; message: string } | null>(null);
  const topRef = useRef<HTMLDivElement>(null);

  const form = useForm<ApplicationInput, unknown, ApplicationOutput>({
    resolver: zodResolver(schema),
    mode: "onTouched",
    reValidateMode: "onChange",
    defaultValues: defaults,
  });
  const {
    register,
    control,
    handleSubmit,
    trigger,
    getValues,
    setError,
    setFocus,
    reset,
    watch,
    formState: { errors, touchedFields, isSubmitting },
  } = form;

  /* ---------- draft persistence (never stores the CV) ---------- */
  useEffect(() => {
    try {
      const raw = localStorage.getItem(draftKey);
      if (!raw) return;
      const parsed: unknown = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") return;
      const draft: Record<string, string> = {};
      for (const k of DRAFT_FIELDS) {
        const v = (parsed as Record<string, unknown>)[k];
        if (typeof v === "string") draft[k] = v.slice(0, 3000);
      }
      if (Object.values(draft).some(Boolean)) {
        reset({ ...defaults, ...(draft as unknown as Partial<ApplicationInput>) });
        setRestored(true);
      }
    } catch {
      /* storage unavailable */
    }
  }, [draftKey, reset]);

  useEffect(() => {
    let t: ReturnType<typeof setTimeout>;
    const sub = watch((values) => {
      clearTimeout(t);
      t = setTimeout(() => {
        try {
          const draft = Object.fromEntries(DRAFT_FIELDS.map((k) => [k, (values as Record<string, unknown>)[k] ?? ""]));
          localStorage.setItem(draftKey, JSON.stringify(draft));
          setSavedAt(new Date());
        } catch {
          /* storage unavailable */
        }
      }, 600);
    });
    return () => {
      clearTimeout(t);
      sub.unsubscribe();
    };
  }, [watch, draftKey]);

  const clearDraft = () => {
    try {
      localStorage.removeItem(draftKey);
    } catch {
      /* ignore */
    }
  };

  /* ---------- navigation ---------- */
  const goTo = (i: number) => {
    setDir(i >= step ? 1 : -1);
    setStep(i);
    setMaxStep((m) => Math.max(m, i));
    requestAnimationFrame(() => topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  const validateStep = async (i: number) => {
    const fields = STEPS[i].fields;
    const ok = await trigger(fields, { shouldFocus: true });
    if (!ok) return false;
    const issues = applicationCrossChecks(getValues(), req).filter((x) => fields.includes(x.path as Name));
    if (issues.length) {
      issues.forEach((x) => setError(x.path as Name, { type: "custom", message: x.message }));
      setFocus(issues[0].path as Name);
      return false;
    }
    return true;
  };

  const next = async () => {
    if (await validateStep(step)) goTo(step + 1);
  };

  const onSubmit = handleSubmit(
    async (values) => {
      const fd = new FormData();
      fd.set("positionSlug", position.slug);
      for (const [k, v] of Object.entries(values)) {
        if (v instanceof File) fd.set(k, v, v.name);
        else fd.set(k, String(v ?? ""));
      }
      const res = await submitApplication(fd);
      if (res.ok) {
        clearDraft();
        setDone({ reference: res.reference, message: res.message });
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      toast.error(res.message);
      if (res.fieldErrors) {
        const entries = Object.entries(res.fieldErrors);
        entries.forEach(([k, m]) => setError(k as Name, { type: "server", message: m }));
        const first = entries[0]?.[0];
        const target = STEPS.findIndex((st) => st.fields.includes(first as Name));
        if (target >= 0) goTo(target);
      }
    },
    (errs) => {
      const first = Object.keys(errs)[0];
      const target = STEPS.findIndex((s) => s.fields.includes(first as Name));
      toast.error("Some details need your attention.");
      if (target >= 0 && target !== step) goTo(target);
    },
  );

  const ok = (name: Name) => !!(touchedFields as unknown as Record<string, unknown>)[name] && !(errors as unknown as Record<string, unknown>)[name];
  const err = (name: Name) => (errors as unknown as Record<string, { message?: string } | undefined>)[name]?.message;

  const now = new Date();
  const dobMax = toISODate(new Date(now.getFullYear() - 18, now.getMonth(), now.getDate()));
  const dobMin = toISODate(new Date(now.getFullYear() - 75, now.getMonth(), now.getDate()));
  const availMin = toISODate(now);
  const availMax = toISODate(new Date(now.getFullYear() + 1, now.getMonth(), now.getDate()));
  const coverLen = (watch("coverLetter") ?? "").trim().length;

  if (done) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        role="status"
        className="flex flex-col items-center gap-4 rounded-3xl border border-line bg-card p-10 text-center sm:p-16"
      >
        <motion.span
          initial={{ scale: 0, rotate: -30 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 220, damping: 14, delay: 0.1 }}
          className="grid size-24 place-items-center rounded-full bg-emerald-500/10 text-emerald-500"
        >
          <CircleCheck className="size-12" />
        </motion.span>
        <h2 className="font-display text-3xl font-semibold">Application submitted!</h2>
        <p className="max-w-md text-muted">{done.message} We&apos;ll review it and contact shortlisted candidates within 10 working days.</p>
        <p className="rounded-full bg-subtle px-4 py-2 font-mono text-sm">
          Reference: <strong>{done.reference}</strong>
        </p>
        <Link href="/careers" className={buttonClasses({ variant: "outline", className: "mt-2" })}>
          Browse more roles
        </Link>
      </motion.div>
    );
  }

  const v = getValues();

  return (
    <div ref={topRef} className="scroll-mt-28">
      {/* Stepper */}
      <ol className="mb-8 grid grid-cols-5 gap-2" aria-label="Application progress">
        {STEPS.map((s, i) => {
          const state = i < step ? "done" : i === step ? "current" : "todo";
          const reachable = i <= maxStep && i !== step;
          return (
            <li key={s.title}>
              <button
                type="button"
                disabled={!reachable}
                onClick={async () => {
                  if (i < step || (await validateStep(step))) goTo(i);
                }}
                aria-current={state === "current" ? "step" : undefined}
                className="group flex w-full flex-col gap-2 text-left disabled:cursor-default"
              >
                <span className="h-1.5 overflow-hidden rounded-full bg-subtle">
                  {/* scaleX, not width: stays on the compositor. */}
                  <span
                    className="block h-full origin-left rounded-full bg-gold-400 transition-transform duration-300 ease-out-strong"
                    style={{ transform: `scaleX(${state === "todo" ? 0 : 1})` }}
                  />
                </span>
                <span className="flex items-center gap-2">
                  <span
                    className={cn(
                      "grid size-6 shrink-0 place-items-center rounded-full text-[11px] font-bold",
                      state === "done" ? "bg-gold-400 text-navy-950" : state === "current" ? "bg-navy-900 text-white dark:bg-white dark:text-navy-950" : "bg-subtle text-muted",
                    )}
                  >
                    {state === "done" ? <Check className="size-3.5" /> : i + 1}
                  </span>
                  <span className={cn("hidden text-sm font-semibold sm:block", state === "todo" && "text-muted")}>{s.title}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      {restored && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-gold-400/40 bg-gold-50 px-4 py-3 text-sm dark:bg-gold-400/10">
          <span>We restored your saved draft. Your CV needs to be re-attached.</span>
          <button
            type="button"
            onClick={() => {
              clearDraft();
              reset(defaults);
              setRestored(false);
              setDir(-1);
              setStep(0);
              setMaxStep(0);
            }}
            className="inline-flex items-center gap-1.5 font-semibold text-gold-700 hover:underline dark:text-gold-300"
          >
            <RotateCcw className="size-3.5" /> Start over
          </button>
        </div>
      )}

      <form onSubmit={onSubmit} noValidate className="rounded-3xl border border-line bg-card p-6 sm:p-10">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-xs font-bold tracking-widest text-gold-600 uppercase">
              Step {step + 1} of {STEPS.length}
            </p>
            <h2 className="mt-1 font-display text-2xl font-semibold">{STEPS[step].description}</h2>
          </div>
          {savedAt && (
            <span className="flex items-center gap-1.5 text-xs text-muted" aria-live="polite">
              <Save className="size-3.5" /> Draft saved {savedAt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
            </span>
          )}
        </div>

        {/* Direction-aware: Continue slides in from the right, Back from the left. Exit is faster than enter. */}
        <AnimatePresence mode="wait" initial={false} custom={dir}>
          <motion.div
            key={step}
            custom={dir}
            variants={{
              enter: (d: number) => ({ opacity: 0, x: 16 * d }),
              center: { opacity: 1, x: 0, transition: { duration: 0.2, ease: EASE_OUT } },
              exit: (d: number) => ({ opacity: 0, x: -16 * d, transition: { duration: 0.14, ease: EASE_OUT } }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            className="mt-8 grid gap-x-5 gap-y-3 sm:grid-cols-2"
          >
            {step === 0 && (
              <>
                <Field id="firstName" label="First name" required error={err("firstName")} valid={ok("firstName")}>
                  <Input id="firstName" autoComplete="given-name" maxLength={50} invalid={!!err("firstName")} aria-describedby={describedBy("firstName", err("firstName"))} {...register("firstName")} />
                </Field>
                <Field id="lastName" label="Last name (father's name)" required error={err("lastName")} valid={ok("lastName")}>
                  <Input id="lastName" autoComplete="family-name" maxLength={50} invalid={!!err("lastName")} aria-describedby={describedBy("lastName", err("lastName"))} {...register("lastName")} />
                </Field>
                <Field id="email" label="Email address" required error={err("email")} valid={ok("email")}>
                  <Input id="email" type="email" inputMode="email" autoComplete="email" maxLength={254} placeholder="name@example.com" invalid={!!err("email")} aria-describedby={describedBy("email", err("email"))} {...register("email")} />
                </Field>
                <Field id="phone" label="Phone number" required error={err("phone")} hint="e.g. 0911 234 567 or +251 911 234 567" valid={ok("phone")}>
                  <Input id="phone" type="tel" inputMode="tel" autoComplete="tel" maxLength={20} invalid={!!err("phone")} aria-describedby={describedBy("phone", err("phone"), "hint")} {...register("phone")} />
                </Field>
                <Field id="dateOfBirth" label="Date of birth" required error={err("dateOfBirth")} hint="You must be 18 or older" valid={ok("dateOfBirth")}>
                  <Input id="dateOfBirth" type="date" autoComplete="bday" min={dobMin} max={dobMax} invalid={!!err("dateOfBirth")} aria-describedby={describedBy("dateOfBirth", err("dateOfBirth"), "hint")} {...register("dateOfBirth")} />
                </Field>
                <Field id="city" label="City of residence" required error={err("city")} valid={ok("city")}>
                  <Input id="city" autoComplete="address-level2" maxLength={60} placeholder="e.g. Adama" invalid={!!err("city")} aria-describedby={describedBy("city", err("city"))} {...register("city")} />
                </Field>
                <fieldset className="sm:col-span-2">
                  <legend className="mb-1.5 text-sm font-semibold">
                    Gender<span className="ml-0.5 text-gold-600">*</span>
                  </legend>
                  <Controller
                    control={control}
                    name="gender"
                    render={({ field }) => (
                      <div className="flex flex-wrap gap-2" role="radiogroup" aria-invalid={!!err("gender") || undefined}>
                        {GENDERS.map((g) => (
                          <label
                            key={g}
                            className={cn(
                              "cursor-pointer rounded-full border px-4 py-2.5 text-sm font-medium transition-[background-color,border-color,color] duration-150 ease has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-gold-400/30",
                              field.value === g ? "border-gold-500 bg-gold-50 text-navy-950 dark:bg-gold-400/10 dark:text-gold-100" : err("gender") ? "border-red-500/70" : "border-line text-muted hover:border-navy-300",
                            )}
                          >
                            <input
                              type="radio"
                              className="sr-only"
                              name={field.name}
                              value={g}
                              checked={field.value === g}
                              onChange={() => field.onChange(g)}
                              onBlur={field.onBlur}
                              ref={field.ref}
                            />
                            {g}
                          </label>
                        ))}
                      </div>
                    )}
                  />
                  {err("gender") && <p role="alert" className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">{err("gender")}</p>}
                </fieldset>
              </>
            )}

            {step === 1 && (
              <>
                <Field id="highestDegree" label="Highest qualification" required error={err("highestDegree")} hint={`Minimum for this role: ${position.minDegree}`} valid={ok("highestDegree")}>
                  <Select id="highestDegree" invalid={!!err("highestDegree")} aria-describedby={describedBy("highestDegree", err("highestDegree"), "hint")} defaultValue="" {...register("highestDegree")}>
                    <option value="" disabled>Select…</option>
                    {DEGREES.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </Select>
                </Field>
                <Field id="graduationYear" label="Graduation year" required error={err("graduationYear")} valid={ok("graduationYear")}>
                  <Input id="graduationYear" inputMode="numeric" maxLength={4} placeholder="e.g. 2019" invalid={!!err("graduationYear")} aria-describedby={describedBy("graduationYear", err("graduationYear"))} {...register("graduationYear")} />
                </Field>
                <Field id="fieldOfStudy" label="Field of study" required error={err("fieldOfStudy")} valid={ok("fieldOfStudy")}>
                  <Input id="fieldOfStudy" maxLength={100} placeholder="e.g. Mathematics Education" invalid={!!err("fieldOfStudy")} aria-describedby={describedBy("fieldOfStudy", err("fieldOfStudy"))} {...register("fieldOfStudy")} />
                </Field>
                <Field id="institution" label="Institution" required error={err("institution")} valid={ok("institution")}>
                  <Input id="institution" maxLength={120} placeholder="e.g. Addis Ababa University" invalid={!!err("institution")} aria-describedby={describedBy("institution", err("institution"))} {...register("institution")} />
                </Field>
              </>
            )}

            {step === 2 && (
              <>
                <Field id="yearsExperience" label="Years of relevant experience" required error={err("yearsExperience")} hint={`Minimum for this role: ${position.minYears} years`} valid={ok("yearsExperience")}>
                  <Input id="yearsExperience" inputMode="decimal" maxLength={4} placeholder="e.g. 4" invalid={!!err("yearsExperience")} aria-describedby={describedBy("yearsExperience", err("yearsExperience"), "hint")} {...register("yearsExperience")} />
                </Field>
                <Field id="availableFrom" label="Available to start" required error={err("availableFrom")} valid={ok("availableFrom")}>
                  <Input id="availableFrom" type="date" min={availMin} max={availMax} invalid={!!err("availableFrom")} aria-describedby={describedBy("availableFrom", err("availableFrom"))} {...register("availableFrom")} />
                </Field>
                <Field id="currentEmployer" label="Current employer" error={err("currentEmployer")}>
                  <Input id="currentEmployer" autoComplete="organization" maxLength={120} invalid={!!err("currentEmployer")} aria-describedby={describedBy("currentEmployer", err("currentEmployer"))} {...register("currentEmployer")} />
                </Field>
                <Field id="expectedSalary" label="Expected monthly salary (ETB)" error={err("expectedSalary")} hint="Gross, digits only">
                  <Input id="expectedSalary" inputMode="numeric" maxLength={9} placeholder="e.g. 45000" invalid={!!err("expectedSalary")} aria-describedby={describedBy("expectedSalary", err("expectedSalary"), "hint")} {...register("expectedSalary")} />
                </Field>
                <Field id="linkedin" label="LinkedIn profile" error={err("linkedin")} className="sm:col-span-2">
                  <Input id="linkedin" type="url" inputMode="url" maxLength={200} placeholder="https://www.linkedin.com/in/your-name" invalid={!!err("linkedin")} aria-describedby={describedBy("linkedin", err("linkedin"))} {...register("linkedin")} />
                </Field>
              </>
            )}

            {step === 3 && (
              <>
                <Field id="cv" label="Curriculum vitae (CV)" required error={err("cv")} className="sm:col-span-2">
                  <Controller
                    control={control}
                    name="cv"
                    render={({ field }) => (
                      <FileDrop
                        id="cv"
                        accept={[".pdf", ".doc", ".docx", ...CV_MIME_TYPES].join(",")}
                        value={field.value as File | undefined}
                        onChange={(f) => {
                          field.onChange(f);
                          void trigger("cv");
                        }}
                        onBlur={field.onBlur}
                        invalid={!!err("cv")}
                        describedBy={describedBy("cv", err("cv"))}
                      />
                    )}
                  />
                </Field>
                <Field
                  id="coverLetter"
                  label="Cover letter"
                  required
                  error={err("coverLetter")}
                  hint="Why are you a strong fit for this role? (150–3,000 characters)"
                  counter={{ value: coverLen, max: 3000, min: 150 }}
                  className="sm:col-span-2"
                >
                  <Textarea id="coverLetter" maxLength={3000} className="min-h-56" invalid={!!err("coverLetter")} aria-describedby={describedBy("coverLetter", err("coverLetter"), "hint")} {...register("coverLetter")} />
                </Field>
              </>
            )}

            {step === 4 && (
              <div className="grid gap-4 sm:col-span-2">
                {STEPS.slice(0, 4).map((s, i) => (
                  <div key={s.title} className="rounded-lg border border-line bg-bg p-5">
                    <div className="mb-3 flex items-center justify-between">
                      <h3 className="font-semibold">{s.title}</h3>
                      <button type="button" onClick={() => goTo(i)} className="inline-flex items-center gap-1 text-sm font-semibold text-gold-600 hover:underline dark:text-gold-300">
                        <Pencil className="size-3.5" /> Edit
                      </button>
                    </div>
                    <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
                      {s.fields.map((f) => {
                        const raw = (v as Record<string, unknown>)[f];
                        const display =
                          raw instanceof File ? `${raw.name} (${formatBytes(raw.size)})` : f === "coverLetter" ? `${String(raw ?? "").trim().length} characters` : String(raw ?? "") || "—";
                        return (
                          <div key={f} className="min-w-0">
                            <dt className="text-xs text-muted">{LABELS[f] ?? f}</dt>
                            <dd className="truncate font-medium">{display}</dd>
                          </div>
                        );
                      })}
                    </dl>
                  </div>
                ))}
                <Checkbox
                  id="declaration"
                  error={err("declaration")}
                  label="I confirm that the information in this application is true and complete, and I consent to Nextstep Education Consultancy processing my data for recruitment purposes."
                  {...register("declaration")}
                />
                <Honeypot {...register("website")} />
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        <div className="mt-10 flex items-center justify-between gap-3 border-t border-line pt-6">
          <Button type="button" variant="ghost" onClick={() => goTo(step - 1)} disabled={step === 0} className={cn(step === 0 && "invisible")}>
            <ArrowLeft className="size-4" /> Back
          </Button>
          {step < STEPS.length - 1 ? (
            <Button type="button" onClick={next}>
              Continue <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </Button>
          ) : (
            <Button type="submit" variant="gold" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="size-4 animate-spin" /> Submitting…
                </>
              ) : (
                <>
                  Submit application <Check className="size-4" />
                </>
              )}
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}

const LABELS: Record<string, string> = {
  firstName: "First name",
  lastName: "Last name",
  email: "Email",
  phone: "Phone",
  dateOfBirth: "Date of birth",
  gender: "Gender",
  city: "City",
  highestDegree: "Highest qualification",
  fieldOfStudy: "Field of study",
  institution: "Institution",
  graduationYear: "Graduation year",
  yearsExperience: "Years of experience",
  currentEmployer: "Current employer",
  linkedin: "LinkedIn",
  expectedSalary: "Expected salary (ETB)",
  availableFrom: "Available from",
  cv: "CV",
  coverLetter: "Cover letter",
};
