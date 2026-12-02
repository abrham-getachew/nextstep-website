import { z } from "zod";
import { consultantProfiles, degreeRank, services, subjects, type Degree } from "./data";

/* ------------------------------------------------------------------ */
/* Primitives                                                           */
/* ------------------------------------------------------------------ */

// Letters from any script (Latin, Ge'ez/Ethiopic, …), combining marks, spaces, apostrophes, dots, hyphens.
const NAME_RE = /^[\p{L}\p{M}][\p{L}\p{M}'’. -]*$/u;
// Ethiopian mobile: 09xxxxxxxx / 07xxxxxxxx, or +2519xxxxxxxx / +2517xxxxxxxx
const ET_PHONE_RE = /^(?:\+251|0)[79]\d{8}$/;
// Generic E.164 international number
const INTL_PHONE_RE = /^\+[1-9]\d{7,14}$/;

export const MAX_CV_BYTES = 5 * 1024 * 1024;
export const CV_MIME_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];
const CV_EXT_RE = /\.(pdf|doc|docx)$/i;

export const normalizePhone = (v: string) => v.replace(/[\s().-]/g, "");

export function parseISODate(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [y, m, d] = value.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  if (date.getFullYear() !== y || date.getMonth() !== m - 1 || date.getDate() !== d) return null;
  return date;
}

function today() {
  const t = new Date();
  return new Date(t.getFullYear(), t.getMonth(), t.getDate());
}

function addDays(d: Date, days: number) {
  const r = new Date(d);
  r.setDate(r.getDate() + days);
  return r;
}

export function ageOn(dob: Date, on = today()) {
  let age = on.getFullYear() - dob.getFullYear();
  const m = on.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && on.getDate() < dob.getDate())) age--;
  return age;
}

const nameField = (label: string, max = 50) =>
  z
    .string()
    .trim()
    .min(1, `${label} is required`)
    .min(2, `${label} must be at least 2 characters`)
    .max(max, `${label} must be at most ${max} characters`)
    .regex(NAME_RE, `${label} can only contain letters, spaces, hyphens and apostrophes`);

const emailField = z
  .string()
  .trim()
  .min(1, "Email address is required")
  .max(254, "Email address is too long")
  .email("Enter a valid email address, e.g. name@example.com")
  .transform((v) => v.toLowerCase());

const phoneField = z
  .string()
  .trim()
  .min(1, "Phone number is required")
  .transform(normalizePhone)
  .refine(
    (v) => ET_PHONE_RE.test(v) || INTL_PHONE_RE.test(v),
    "Enter a valid phone number, e.g. 0911 234 567 or +251 911 234 567",
  );

const optionalText = (label: string, max: number) =>
  z.string().trim().max(max, `${label} must be at most ${max} characters`);

const requiredCheck = (message: string) => z.boolean().refine((v) => v === true, message);

// Hidden honeypot field. Humans never see it, so it must stay empty.
const honeypot = z.string().max(0, "Spam detected").optional();

/* ------------------------------------------------------------------ */
/* Contact / consultation request                                       */
/* ------------------------------------------------------------------ */

export const ORG_TYPES = [
  "School",
  "University / College",
  "Government education office",
  "NGO / Development partner",
  "Private company",
  "Parent / Student",
  "Other",
] as const;

export const SERVICE_OPTIONS = [
  { value: "subject-consultancy", label: "Subject-specific consultancy" },
  ...services.map((s) => ({ value: s.slug, label: s.name.charAt(0).toUpperCase() + s.name.slice(1) })),
  { value: "other", label: "Something else" },
] as const;

const serviceValues = SERVICE_OPTIONS.map((o) => o.value) as [string, ...string[]];
const subjectNames = subjects.map((s) => s.name) as [string, ...string[]];

export const CONTACT_METHODS = ["email", "phone"] as const;

export const contactSchema = z
  .object({
    fullName: nameField("Full name", 80),
    email: emailField,
    phone: phoneField,
    organization: optionalText("Organization", 120),
    orgType: z.enum(ORG_TYPES, { error: "Please select your organization type" }),
    service: z.enum(serviceValues, { error: "Please choose a service" }),
    subject: z.string().optional(),
    preferredDate: z
      .string()
      .optional()
      .superRefine((value, ctx) => {
        if (!value) return;
        const d = parseISODate(value);
        const msg = !d
          ? "Enter a valid date"
          : d < addDays(today(), 1)
            ? "Choose a date from tomorrow onwards"
            : d > addDays(today(), 180)
              ? "Choose a date within the next 6 months"
              : d.getDay() === 0 || d.getDay() === 6
                ? "We meet Monday to Friday. Please pick a weekday"
                : null;
        if (msg) ctx.addIssue({ code: "custom", message: msg });
      }),
    contactMethod: z.enum(CONTACT_METHODS, { error: "Choose how we should contact you" }),
    message: z
      .string()
      .trim()
      .min(1, "Please tell us about your needs")
      .min(30, "Please give a bit more detail (at least 30 characters)")
      .max(2000, "Message must be at most 2,000 characters"),
    consent: requiredCheck("Please agree to be contacted about your request"),
    // Set when the request is made from a consultant's profile page.
    consultant: z
      .string()
      .optional()
      .refine((v) => !v || consultantProfiles.some((p) => p.name === v), "Unknown consultant"),
    website: honeypot,
  })
  .refine((d) => d.service !== "subject-consultancy" || subjectNames.includes(d.subject ?? ""), {
    path: ["subject"],
    message: "Please choose a subject area",
    // Run even when unrelated fields are still invalid, so the error shows right away.
    when: (payload) => {
      const v = payload.value as { service?: unknown; subject?: unknown } | undefined;
      return typeof v?.service === "string";
    },
  });

export type ContactInput = z.input<typeof contactSchema>;
export type ContactOutput = z.output<typeof contactSchema>;

/* ------------------------------------------------------------------ */
/* Newsletter                                                           */
/* ------------------------------------------------------------------ */

export const newsletterSchema = z.object({ email: emailField, website: honeypot });
export type NewsletterInput = z.input<typeof newsletterSchema>;

/* ------------------------------------------------------------------ */
/* Job application (multi-step)                                         */
/* ------------------------------------------------------------------ */

export const DEGREES = ["Diploma", "BA/BSc", "MA/MSc", "PhD"] as const satisfies readonly Degree[];
export const GENDERS = ["Female", "Male", "Prefer not to say"] as const;

const cvFile = z
  .custom<File>((v) => typeof File !== "undefined" && v instanceof File, { error: "Please upload your CV" })
  .refine((f) => f.size > 0, "The selected file is empty")
  .refine((f) => f.size <= MAX_CV_BYTES, "Your CV must be 5 MB or smaller")
  .refine(
    (f) => CV_EXT_RE.test(f.name) && (f.type === "" || CV_MIME_TYPES.includes(f.type)),
    "Your CV must be a PDF, DOC or DOCX file",
  );

export const personalStep = z.object({
  firstName: nameField("First name"),
  lastName: nameField("Last name"),
  email: emailField,
  phone: phoneField,
  dateOfBirth: z
    .string()
    .min(1, "Date of birth is required")
    .refine((v) => parseISODate(v) !== null, "Enter a valid date")
    .refine((v) => {
      const d = parseISODate(v);
      return !d || ageOn(d) >= 18;
    }, "You must be at least 18 years old")
    .refine((v) => {
      const d = parseISODate(v);
      return !d || ageOn(d) <= 75;
    }, "Please check your date of birth"),
  gender: z.enum(GENDERS, { error: "Please select an option" }),
  city: nameField("City", 60),
});

const currentYear = new Date().getFullYear();

export const educationStep = z.object({
  highestDegree: z.enum(DEGREES, { error: "Please select your highest qualification" }),
  fieldOfStudy: z
    .string()
    .trim()
    .min(1, "Field of study is required")
    .min(2, "Field of study must be at least 2 characters")
    .max(100, "Field of study must be at most 100 characters"),
  institution: z
    .string()
    .trim()
    .min(1, "Institution is required")
    .min(3, "Institution must be at least 3 characters")
    .max(120, "Institution must be at most 120 characters"),
  graduationYear: z
    .string()
    .trim()
    .min(1, "Graduation year is required")
    .regex(/^\d{4}$/, "Enter a 4-digit year")
    .refine((v) => Number(v) >= 1960 && Number(v) <= currentYear, `Year must be between 1960 and ${currentYear}`),
});

export const experienceStep = z.object({
  yearsExperience: z
    .string()
    .trim()
    .min(1, "Years of experience is required")
    .regex(/^\d{1,2}(\.\d)?$/, "Enter a number, e.g. 4 or 4.5")
    .refine((v) => Number(v) <= 50, "Years of experience must be 50 or less"),
  currentEmployer: optionalText("Current employer", 120),
  linkedin: z
    .string()
    .trim()
    .max(200, "URL is too long")
    .refine(
      (v) => v === "" || /^https:\/\/([a-z]{2,3}\.)?linkedin\.com\/in\/[A-Za-z0-9\-_%]{3,100}\/?$/.test(v),
      "Enter a LinkedIn profile URL like https://www.linkedin.com/in/your-name",
    ),
  expectedSalary: z
    .string()
    .trim()
    .refine((v) => v === "" || /^\d+$/.test(v.replace(/,/g, "")), "Use digits only, e.g. 45000")
    .refine((v) => {
      if (v === "") return true;
      const n = Number(v.replace(/,/g, ""));
      return n >= 1000 && n <= 1_000_000;
    }, "Expected salary must be between 1,000 and 1,000,000 ETB"),
  availableFrom: z
    .string()
    .min(1, "Availability date is required")
    .refine((v) => parseISODate(v) !== null, "Enter a valid date")
    .refine((v) => {
      const d = parseISODate(v);
      return !d || d >= today();
    }, "Availability date cannot be in the past")
    .refine((v) => {
      const d = parseISODate(v);
      return !d || d <= addDays(today(), 365);
    }, "Availability date must be within the next 12 months"),
});

export const documentsStep = z.object({
  cv: cvFile,
  coverLetter: z
    .string()
    .trim()
    .min(1, "Cover letter is required")
    .min(150, "Your cover letter should be at least 150 characters")
    .max(3000, "Your cover letter must be at most 3,000 characters"),
  declaration: requiredCheck("You must confirm that the information is accurate"),
  website: honeypot,
});

export const applicationSteps = [personalStep, educationStep, experienceStep, documentsStep] as const;

export type Requirements = { minYears: number; minDegree: Degree };

/**
 * Cross-field rules that depend on the position or on several fields.
 * Shared by the full schema (server + final submit) and the per-step checks in the wizard.
 */
export function applicationCrossChecks(
  data: Partial<Record<"highestDegree" | "yearsExperience" | "dateOfBirth" | "graduationYear", string>>,
  req: Requirements,
) {
  const issues: { path: string; message: string }[] = [];
  const dob = data.dateOfBirth ? parseISODate(data.dateOfBirth) : null;

  if (data.highestDegree && data.highestDegree in degreeRank && degreeRank[data.highestDegree as Degree] < degreeRank[req.minDegree]) {
    issues.push({ path: "highestDegree", message: `This position requires at least a ${req.minDegree} degree` });
  }
  if (data.graduationYear && dob && Number(data.graduationYear) < dob.getFullYear() + 15) {
    issues.push({ path: "graduationYear", message: "Graduation year looks too early for your date of birth" });
  }
  if (data.yearsExperience) {
    const years = Number(data.yearsExperience);
    if (Number.isFinite(years) && years < req.minYears) {
      issues.push({ path: "yearsExperience", message: `This position requires at least ${req.minYears} years of experience` });
    } else if (dob && Number.isFinite(years) && years > ageOn(dob) - 16) {
      issues.push({ path: "yearsExperience", message: "Years of experience doesn't match your date of birth" });
    }
  }
  return issues;
}

export function makeApplicationSchema(requirements: Requirements) {
  return z
    .object({
      ...personalStep.shape,
      ...educationStep.shape,
      ...experienceStep.shape,
      ...documentsStep.shape,
    })
    .superRefine((data, ctx) => {
      for (const issue of applicationCrossChecks(data, requirements)) {
        ctx.addIssue({ code: "custom", path: [issue.path], message: issue.message });
      }
    });
}

export type ApplicationSchema = ReturnType<typeof makeApplicationSchema>;
export type ApplicationInput = z.input<ApplicationSchema>;
export type ApplicationOutput = z.output<ApplicationSchema>;

/** Field → step index map, used to jump to the step with the first error. */
export const applicationFieldStep: Record<string, number> = Object.fromEntries(
  applicationSteps.flatMap((schema, i) => Object.keys(schema.shape).map((k) => [k, i])),
);

/** Turn a ZodError into { field: firstMessage }. */
export function fieldErrors(error: z.ZodError) {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}
