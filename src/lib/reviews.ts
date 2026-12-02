import { z } from "zod";

/**
 * Client reviews. A client gets a personal review code from the admin after a consultation; the code is
 * tied to one consultant, so only real clients can rate, and each code leaves at most one review.
 * Shared types and pure helpers only: safe to import from client components.
 */

export type Client = {
  /** Personal review code, e.g. NS-7K4Q2M. */
  code: string;
  name: string;
  consultantSlug: string;
  createdAt: string;
};

export type Review = {
  id: string;
  code: string;
  consultantSlug: string;
  /** Public name, shortened: "Hana T." */
  name: string;
  rating: number;
  comment: string;
  createdAt: string;
  updatedAt?: string;
  /** Hidden by the admin: kept, but not shown or counted. */
  hidden?: boolean;
};

export const CODE_PATTERN = /^NS-[A-HJ-NP-Z2-9]{6}$/;

/** "hana tesfaye" -> "Hana T." */
export function publicName(full: string) {
  const parts = full.trim().split(/\s+/).filter(Boolean);
  const cap = (w: string) => w.charAt(0).toUpperCase() + w.slice(1);
  if (parts.length === 0) return "Client";
  return parts.length === 1 ? cap(parts[0]) : `${cap(parts[0])} ${parts[parts.length - 1].charAt(0).toUpperCase()}.`;
}

/** Average rating and count from the visible reviews of one consultant. */
export function ratingSummary(reviews: Review[], consultantSlug: string) {
  const mine = reviews.filter((r) => r.consultantSlug === consultantSlug && !r.hidden);
  const average = mine.length ? mine.reduce((s, r) => s + r.rating, 0) / mine.length : 0;
  return { count: mine.length, average: Math.round(average * 10) / 10 };
}

export const reviewSchema = z.object({
  code: z
    .string()
    .trim()
    .transform((v) => v.toUpperCase().replace(/\s+/g, ""))
    .transform((v) => (v.startsWith("NS-") ? v : v.startsWith("NS") ? `NS-${v.slice(2)}` : `NS-${v}`))
    .refine((v) => CODE_PATTERN.test(v), "Enter the review code you received, e.g. NS-7K4Q2M"),
  rating: z
    .string()
    .refine((v) => ["1", "2", "3", "4", "5"].includes(v), "Choose a rating from 1 to 5 stars")
    .transform(Number),
  comment: z.string().trim().min(10, "Write at least 10 characters").max(1000, "At most 1,000 characters"),
});
export type ReviewInput = z.input<typeof reviewSchema>;
