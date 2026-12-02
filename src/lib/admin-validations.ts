import { z } from "zod";
import { subjects } from "./data";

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
    positionSlug: z.string().refine((v) => subjects.some((s) => s.slug === v), "Choose a subject"),
    isManager: z.boolean(),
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
    helpsWith: lines(12, 200, "How they can help").refine((a) => a.length > 0, "Add at least one line"),
    worksWith: lines(10, 60, "Works with"),
    showStats: z.boolean(),
    rating: optionalNumber(0, 5, "Rating must be between 0 and 5"),
    reviews: optionalNumber(0, 1_000_000, "Enter a whole number", true),
    consultations: optionalNumber(0, 10_000_000, "Enter a whole number", true),
    removePhoto: z.boolean(),
  })
  .superRefine((d, ctx) => {
    if (!d.showStats) return;
    for (const key of ["rating", "reviews", "consultations"] as const) {
      if (d[key] === "") ctx.addIssue({ code: "custom", path: [key], message: "Required when stats are shown" });
    }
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
