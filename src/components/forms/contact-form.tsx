"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "motion/react";
import { CircleCheck, Loader2, Mail, Phone, Send } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { submitContact } from "@/app/actions";
import { subjects } from "@/lib/data";
import { EASE_OUT } from "@/lib/motion";
import { cn, toISODate } from "@/lib/utils";
import {
  contactSchema,
  ORG_TYPES,
  SERVICE_OPTIONS,
  type ContactInput,
  type ContactOutput,
} from "@/lib/validations";
import { Button } from "../ui/button";
import { Checkbox, describedBy, Field, Honeypot, Input, Select, Textarea } from "../ui/form";

const empty: ContactInput = {
  fullName: "",
  email: "",
  phone: "",
  organization: "",
  orgType: "" as ContactInput["orgType"],
  service: "",
  subject: "",
  preferredDate: "",
  contactMethod: "email",
  message: "",
  consent: false,
  consultant: "",
  website: "",
};

export function ContactForm({
  defaultService,
  defaultSubject,
  consultant,
  managerName,
}: {
  defaultService?: string;
  defaultSubject?: string;
  /** When set, the request is addressed to this consultant (profile pages). */
  consultant?: string;
  /** Requests are always handled by the manager, who arranges the consultant. */
  managerName?: string;
}) {
  const [done, setDone] = useState<{ reference: string; message: string } | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    setError,
    setFocus,
    formState: { errors, touchedFields, isSubmitting, submitCount },
  } = useForm<ContactInput, unknown, ContactOutput>({
    resolver: zodResolver(contactSchema),
    mode: "onTouched",
    reValidateMode: "onChange",
    defaultValues: { ...empty, service: defaultService ?? "", subject: defaultSubject ?? "", consultant: consultant ?? "" },
  });

  const service = watch("service");
  const message = watch("message") ?? "";
  const contactMethod = watch("contactMethod");

  const now = new Date();
  const minDate = toISODate(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1));
  const maxDate = toISODate(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 180));

  const ok = (name: keyof ContactInput) => !!touchedFields[name] && !errors[name];

  const onSubmit = handleSubmit(
    async (values) => {
      const fd = new FormData();
      for (const [k, v] of Object.entries(values)) fd.set(k, String(v ?? ""));
      const res = await submitContact(fd);
      if (res.ok) {
        setDone({ reference: res.reference, message: res.message });
        reset({ ...empty, service: defaultService ?? "", subject: defaultSubject ?? "", consultant: consultant ?? "" });
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else if (res.fieldErrors) {
        const entries = Object.entries(res.fieldErrors);
        entries.forEach(([k, m]) => setError(k as keyof ContactInput, { message: m }));
        if (entries[0]) setFocus(entries[0][0] as keyof ContactInput);
        toast.error(res.message);
      } else {
        toast.error(res.message);
      }
    },
    () => toast.error("Please fix the highlighted fields."),
  );

  if (done) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.25, ease: EASE_OUT }}
        className="flex flex-col items-center gap-4 rounded-3xl border border-line bg-card p-10 text-center sm:p-14"
        role="status"
      >
        <motion.span
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 260, damping: 15, delay: 0.1 }}
          className="grid size-20 place-items-center rounded-full bg-emerald-500/10 text-emerald-500"
        >
          <CircleCheck className="size-10" />
        </motion.span>
        <h2 className="font-display text-3xl font-semibold">Request received</h2>
        <p className="max-w-md text-muted">{done.message}</p>
        <p className="rounded-full bg-subtle px-4 py-2 font-mono text-sm">
          Reference: <strong>{done.reference}</strong>
        </p>
        <Button variant="outline" onClick={() => setDone(null)} className="mt-2">
          Send another request
        </Button>
      </motion.div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="relative rounded-3xl border border-line bg-card p-6 sm:p-10">
      <h2 className="font-display text-2xl font-semibold">
        Request a consultation
      </h2>
      {consultant && (
        <p className="mt-3 inline-flex items-center gap-2 rounded-2xl bg-gold-50 px-3 py-1.5 text-sm font-medium text-gold-700 dark:bg-gold-400/10 dark:text-gold-300">
          {managerName === consultant
            ? `Your request goes to ${consultant}, our Managing Director.`
            : `Your request goes to ${managerName ? `our Managing Director, ${managerName},` : "our Managing Director,"} who arranges your session with ${consultant}.`}
        </p>
      )}
      <input type="hidden" {...register("consultant")} />
      <p className="mt-1 text-sm text-muted">
        Fields marked <span className="text-gold-600">*</span> are required.
      </p>

      {submitCount > 0 && Object.keys(errors).length > 0 && (
        <div role="alert" className="mt-6 rounded-lg border border-red-500/30 bg-red-500/5 p-4 text-sm text-red-700 dark:text-red-300">
          Please correct {Object.keys(errors).length} {Object.keys(errors).length === 1 ? "field" : "fields"} below.
        </div>
      )}

      <div className="mt-8 grid gap-x-5 gap-y-3 sm:grid-cols-2">
        <Field id="fullName" label="Full name" required error={errors.fullName?.message} valid={ok("fullName")}>
          <Input
            id="fullName"
            autoComplete="name"
            maxLength={80}
            placeholder="e.g. Hana Tesfaye"
            invalid={!!errors.fullName}
            aria-describedby={describedBy("fullName", errors.fullName?.message)}
            {...register("fullName")}
          />
        </Field>
        <Field id="email" label="Email address" required error={errors.email?.message} valid={ok("email")}>
          <Input
            id="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            maxLength={254}
            placeholder="name@school.edu.et"
            invalid={!!errors.email}
            aria-describedby={describedBy("email", errors.email?.message)}
            {...register("email")}
          />
        </Field>
        <Field id="phone" label="Phone number" required error={errors.phone?.message} hint="Ethiopian or international format" valid={ok("phone")}>
          <Input
            id="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            maxLength={20}
            placeholder="0911 234 567"
            invalid={!!errors.phone}
            aria-describedby={describedBy("phone", errors.phone?.message, "Ethiopian or international format")}
            {...register("phone")}
          />
        </Field>
        <Field id="organization" label="Organization" error={errors.organization?.message}>
          <Input
            id="organization"
            autoComplete="organization"
            maxLength={120}
            placeholder="School or institution name"
            invalid={!!errors.organization}
            aria-describedby={describedBy("organization", errors.organization?.message)}
            {...register("organization")}
          />
        </Field>
        <Field id="orgType" label="Organization type" required error={errors.orgType?.message} valid={ok("orgType")}>
          <Select id="orgType" invalid={!!errors.orgType} aria-describedby={describedBy("orgType", errors.orgType?.message)} {...register("orgType")}>
            <option value="" disabled>
              Select…
            </option>
            {ORG_TYPES.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </Select>
        </Field>
        <Field id="service" label="Service needed" required error={errors.service?.message} valid={ok("service")}>
          <Select id="service" invalid={!!errors.service} aria-describedby={describedBy("service", errors.service?.message)} {...register("service")}>
            <option value="" disabled>
              Select…
            </option>
            {SERVICE_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </Select>
        </Field>

        <AnimatePresence initial={false}>
          {service === "subject-consultancy" && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto", transition: { duration: 0.22, ease: EASE_OUT } }}
              exit={{ opacity: 0, height: 0, transition: { duration: 0.16, ease: EASE_OUT } }}
              className="overflow-hidden sm:col-span-2"
            >
              <Field id="subject" label="Subject area" required error={errors.subject?.message} className="pt-1">
                <Select id="subject" invalid={!!errors.subject} aria-describedby={describedBy("subject", errors.subject?.message)} {...register("subject")}>
                  <option value="">Select a subject…</option>
                  {subjects.map((s) => (
                    <option key={s.slug} value={s.name}>
                      {s.name}
                    </option>
                  ))}
                </Select>
              </Field>
            </motion.div>
          )}
        </AnimatePresence>

        <Field id="preferredDate" label="Preferred meeting date" error={errors.preferredDate?.message} hint="Weekdays only, within 6 months">
          <Input
            id="preferredDate"
            type="date"
            min={minDate}
            max={maxDate}
            invalid={!!errors.preferredDate}
            aria-describedby={describedBy("preferredDate", errors.preferredDate?.message, "Weekdays only, within 6 months")}
            {...register("preferredDate")}
          />
        </Field>

        <fieldset className="flex flex-col gap-1.5">
          <legend className="mb-1.5 text-sm font-semibold">
            Preferred contact method<span className="ml-0.5 text-gold-600">*</span>
          </legend>
          <div className="grid h-12 grid-cols-2 gap-2">
            {(
              [
                { v: "email", label: "Email", icon: Mail },
                { v: "phone", label: "Phone", icon: Phone },
              ] as const
            ).map(({ v, label, icon: Icon }) => (
              <label
                key={v}
                className={cn(
                  "flex cursor-pointer items-center justify-center gap-2 rounded-xl border text-sm font-medium transition-[background-color,border-color,color] duration-150 ease has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-gold-400/30",
                  contactMethod === v ? "border-gold-500 bg-gold-50 text-navy-950 dark:bg-gold-400/10 dark:text-gold-100" : "border-line text-muted hover:border-navy-300",
                )}
              >
                <input type="radio" value={v} className="sr-only" {...register("contactMethod")} />
                <Icon className="size-4" /> {label}
              </label>
            ))}
          </div>
          {errors.contactMethod && <p className="text-xs text-red-600">{errors.contactMethod.message}</p>}
        </fieldset>

        <Field
          id="message"
          label="How can we help?"
          required
          error={errors.message?.message}
          hint="Describe your goals, context and timeline"
          counter={{ value: message.trim().length, max: 2000, min: 30 }}
          className="sm:col-span-2"
        >
          <Textarea
            id="message"
            maxLength={2000}
            placeholder="e.g. We'd like to train 40 Grade 9 mathematics teachers on competency-based assessment before next semester…"
            invalid={!!errors.message}
            aria-describedby={describedBy("message", errors.message?.message, "Describe your goals, context and timeline")}
            {...register("message")}
          />
        </Field>

        <div className="sm:col-span-2">
          <Checkbox
            id="consent"
            error={errors.consent?.message}
            label="I agree that Nextstep Education Consultancy may store my details and contact me about this request."
            {...register("consent")}
          />
        </div>
        <Honeypot {...register("website")} />
      </div>

      <Button type="submit" size="lg" disabled={isSubmitting} className="mt-8 w-full sm:w-auto">
        {isSubmitting ? (
          <>
            <Loader2 className="size-4 animate-spin" /> Sending…
          </>
        ) : (
          <>
            Send request <Send className="size-4" />
          </>
        )}
      </Button>
    </form>
  );
}
