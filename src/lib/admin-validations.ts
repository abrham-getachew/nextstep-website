import { z } from "zod";
import { isManagementRole, isSubjectRole } from "./content";
import { positions } from "./data";

const httpsUrl = (label: string) =>
  z
    .string()
    .trim()
    .max(300, `${label} link is too long`)
    .refine((v) => {
      if (!v) return true;
      try {
        return new URL(v).protocol === "https:";
      } catch {
        return false;
      }
    }, `${label} link must start with https://`);

const phone = z
  .string()
  .trim()
  .refine((v) => !v || /^\+?[\d\s()-]{9,20}$/.test(v), "Enter a phone number like 0911 72 24 43")
  .refine((v) => !v || v.replace(/\D/g, "").length >= 9, "Phone number is too short");

export const loginSchema = z.object({
  username: z.string().trim().min(1, "Enter your username").max(100),
  password: z.string().min(1, "Enter your password").max(200),
});

export const settingsSchema = z
  .object({
    email: z.string().trim().min(1, "Email is required").max(120).email("Enter a valid email address"),
    phone1: phone.refine((v) => v.length > 0, "At least one phone number is required"),
    phone2: phone,
    phone3: phone,
    address: z.string().trim().min(5, "Address is too short").max(200, "Address is too long"),
    addressLocal: z.string().trim().max(100, "Too long"),
    mapUrl: httpsUrl("Map"),
    hours: z.string().trim().min(3, "Office hours are required").max(100, "Too long"),
    managerName: z
      .string()
      .trim()
      .max(80, "Name is too long")
      .refine((v) => !v || /^[\p{L}\s.'-]{2,}$/u.test(v), "Use letters only"),
    managerTitle: z.string().trim().min(3, "Title is required").max(80, "Title is too long"),
    facebook: httpsUrl("Facebook"),
    telegram: httpsUrl("Telegram"),
    whatsapp: httpsUrl("WhatsApp"),
    tiktok: httpsUrl("TikTok"),
    linkedin: httpsUrl("LinkedIn"),
    youtube: httpsUrl("YouTube"),
  })
  .refine((d) => !d.mapUrl || /google\.[a-z.]+\/maps|maps\.app\.goo\.gl|goo\.gl\/maps/.test(d.mapUrl), {
    path: ["mapUrl"],
    message: "Paste a Google Maps link",
  });

const lines = (max: number, each: number, label: string) =>
  z
    .string()
    .max(max * (each + 2), `Too much text in ${label}`)
    .transform((v) =>
      v
        .split(/\r?\n/)
        .map((l) => l.trim().replace(/^[-•*]\s*/, ""))
        .filter(Boolean),
    )
    .refine((a) => a.length <= max, `${label}: at most ${max} lines`)
    .refine((a) => a.every((l) => l.length <= each), `${label}: each line must be at most ${each} characters`);

const optionalNumber = (min: number, max: number, msg: string, int = false) =>
  z
    .string()
    .trim()
    .refine((v) => v === "" || (!Number.isNaN(Number(v)) && Number(v) >= min && Number(v) <= max && (!int || Number.isInteger(Number(v)))), msg);

export const profileSchema = z
  .object({
    originalSlug: z.string().max(100),
    name: z
      .string()
      .trim()
      .min(1, "Name is required")
      .max(80, "Name is too long")
      .regex(/^[\p{L}\s.'-]{2,}$/u, "Use letters only"),
    positionSlug: z.string().refine((v) => isSubjectRole(v) || isManagementRole(v), "Choose a role"),
    /** Optional management role held as well, e.g. a subject consultant who is also the Managing Director. */
    extraRole: z.string().refine((v) => v === "" || isManagementRole(v), "Choose a management role"),
    bio: z
      .string()
      .trim()
      .min(50, "Write at least 50 characters")
      .max(3000, "Bio must be at most 3,000 characters")
      .transform((v) =>
        v
          .split(/\r?\n\s*\r?\n/)
          .map((p) => p.replace(/\s+/g, " ").trim())
          .filter(Boolean),
      ),
    qualifications: lines(10, 200, "Qualifications"),
    helpsWith: lines(12, 200, "How they can help").refine((a) => a.length > 0, "Add at least one line"),
    worksWith: lines(10, 60, "Works with"),
    showStats: z.boolean(),
    consultations: optionalNumber(0, 10_000_000, "Enter a whole number", true),
    removePhoto: z.boolean(),
  })
  .superRefine((d, ctx) => {
    if (d.extraRole && d.extraRole === d.positionSlug) ctx.addIssue({ code: "custom", path: ["extraRole"], message: "This is already their main role" });
    if (d.showStats && d.consultations === "") ctx.addIssue({ code: "custom", path: ["consultations"], message: "Required when shown" });
  });

export const jobSchema = z.object({
  id: z.string().max(60),
  positionSlug: z.string().refine((v) => positions.some((p) => p.slug === v), "Choose a role"),
  title: z.string().trim().max(120, "Title is too long"),
  openings: z
    .string()
    .trim()
    .refine((v) => /^\d+$/.test(v) && Number(v) >= 1 && Number(v) <= 500, "Enter a number from 1 to 500")
    .transform(Number),
  employmentType: z.enum(["Full-time", "Part-time", "Contract"], { message: "Choose a type" }),
  location: z.string().trim().min(2, "Location is required").max(100, "Too long"),
  deadline: z
    .string()
    .trim()
    .refine((v) => v === "" || (/^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v))), "Enter a valid date"),
  summary: z.string().trim().min(20, "Write at least 20 characters").max(2000, "At most 2,000 characters"),
  open: z.boolean(),
});

export const announcementSchema = z
  .object({
    id: z.string().max(60),
    title: z.string().trim().min(3, "Title is required").max(140, "Title is too long"),
    body: z.string().trim().min(10, "Write at least 10 characters").max(5000, "At most 5,000 characters"),
    linkLabel: z.string().trim().max(40, "At most 40 characters"),
    linkUrl: z
      .string()
      .trim()
      .max(500, "Link is too long")
      // A page on this site ("/contact") or a full https address; never javascript: or //other-site.
      .refine((v) => v === "" || /^\/(?![\/\\])\S*$/.test(v) || (/^https:\/\/\S+$/i.test(v) && URL.canParse(v)), "Use a full https:// link, or a page such as /contact"),
    until: z
      .string()
      .trim()
      .refine((v) => v === "" || (/^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v))), "Enter a valid date"),
    pinned: z.boolean(),
    published: z.boolean(),
    removePhoto: z.boolean(),
  })
  .superRefine((d, ctx) => {
    if (d.linkLabel && !d.linkUrl) ctx.addIssue({ code: "custom", path: ["linkUrl"], message: "Add the link this button opens" });
  });

export const clientSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Client name is required")
    .max(80, "Name is too long")
    .regex(/^[\p{L}\s.'-]{2,}$/u, "Use letters only"),
  consultantSlug: z.string().min(1, "Choose a consultant").max(100),
});

export const PHOTO_MAX_BYTES = 3 * 1024 * 1024;

/** Checks the real file type from its first bytes, not the name. */
export function sniffImage(head: Uint8Array): "image/jpeg" | "image/png" | "image/webp" | null {
  if (head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff) return "image/jpeg";
  if (head[0] === 0x89 && head[1] === 0x50 && head[2] === 0x4e && head[3] === 0x47) return "image/png";
  if (head[0] === 0x52 && head[1] === 0x49 && head[2] === 0x46 && head[3] === 0x46 && head[8] === 0x57 && head[9] === 0x45 && head[10] === 0x42 && head[11] === 0x50)
    return "image/webp";
  return null;
}
