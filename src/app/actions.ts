"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { publicName, reviewSchema, type Review } from "@/lib/reviews";
import { getClients, getReviews, saveReviews } from "@/lib/server/reviews";
import { getPosition } from "@/lib/data";
import { getContent } from "@/lib/server/content";
import { addSubmission, listSubmissions, putMedia, StorageNotConfigured, type SubmissionKind } from "@/lib/server/store";
import { contactSchema, fieldErrors, makeApplicationSchema, newsletterSchema } from "@/lib/validations";

export type ActionResult =
  | { ok: true; reference: string; message: string }
  | { ok: false; message: string; fieldErrors?: Record<string, string> };

/* --- very small in-memory rate limiter (per server instance) --- */
const hits = new Map<string, number[]>();
async function rateLimited(bucket: string, limit = 5, windowMs = 10 * 60 * 1000) {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "local";
  const key = `${bucket}:${ip}`;
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  recent.push(now);
  hits.set(key, recent);
  return recent.length > limit;
}

function reference(prefix: string) {
  const rand = crypto.randomUUID().slice(0, 6).toUpperCase();
  const d = new Date();
  return `${prefix}-${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}-${rand}`;
}

/** Save a submission. Without storage (no database yet) it is logged so nothing is lost silently. */
async function save(kind: SubmissionKind, data: Record<string, unknown>, file?: { bytes: Buffer; type: string; name: string }) {
  try {
    const fileId = file ? await putMedia(file.bytes, file.type, file.name, false) : undefined;
    await addSubmission(kind, data, fileId);
    return true;
  } catch (e) {
    if (e instanceof StorageNotConfigured) {
      console.warn(`[${kind}] storage not configured, submission only logged`, data);
      return true;
    }
    console.error(`[${kind}] could not save submission`, e);
    return false;
  }
}

const saveFailed = (): ActionResult => ({
  ok: false,
  message: "We couldn't send this right now. Please try again in a minute, or call us on 0911 72 24 43.",
});

const str = (fd: FormData, key: string) => {
  const v = fd.get(key);
  return typeof v === "string" ? v : "";
};

export async function submitContact(fd: FormData): Promise<ActionResult> {
  if (await rateLimited("contact")) {
    return { ok: false, message: "Too many requests. Please try again in a few minutes." };
  }
  const parsed = contactSchema.safeParse({
    fullName: str(fd, "fullName"),
    email: str(fd, "email"),
    phone: str(fd, "phone"),
    organization: str(fd, "organization"),
    orgType: str(fd, "orgType"),
    service: str(fd, "service"),
    subject: str(fd, "subject") || undefined,
    preferredDate: str(fd, "preferredDate") || undefined,
    contactMethod: str(fd, "contactMethod"),
    message: str(fd, "message"),
    consent: str(fd, "consent") === "true",
    consultant: str(fd, "consultant") || undefined,
    website: str(fd, "website"),
  });
  if (!parsed.success) {
    return { ok: false, message: "Please fix the highlighted fields.", fieldErrors: fieldErrors(parsed.error) };
  }

  const content = await getContent();
  if (parsed.data.consultant && !content.profiles.some((p) => p.name === parsed.data.consultant)) {
    return { ok: false, message: "Please fix the highlighted fields.", fieldErrors: { consultant: "Unknown consultant" } };
  }

  const { website: _hp, consent: _c, ...request } = parsed.data;
  const ref = reference("REQ");
  if (!(await save("request", { ...request, reference: ref }))) return saveFailed();

  return {
    ok: true,
    reference: ref,
    message:
      parsed.data.consultant && parsed.data.consultant !== content.manager.name
        ? `Thank you, ${parsed.data.fullName.split(" ")[0]}! Our Managing Director will contact you within 2 working days to arrange your session with ${parsed.data.consultant}.`
        : `Thank you, ${parsed.data.fullName.split(" ")[0]}! Our Managing Director will contact you within 2 working days.`,
  };
}

export async function submitApplication(fd: FormData): Promise<ActionResult> {
  if (await rateLimited("apply", 3)) {
    return { ok: false, message: "Too many applications from this connection. Please try again later." };
  }
  const position = getPosition(str(fd, "positionSlug"));
  if (!position) return { ok: false, message: "This position no longer exists." };

  const schema = makeApplicationSchema({ minYears: position.minYears, minDegree: position.minDegree });
  const parsed = schema.safeParse({
    firstName: str(fd, "firstName"),
    lastName: str(fd, "lastName"),
    email: str(fd, "email"),
    phone: str(fd, "phone"),
    dateOfBirth: str(fd, "dateOfBirth"),
    gender: str(fd, "gender"),
    city: str(fd, "city"),
    highestDegree: str(fd, "highestDegree"),
    fieldOfStudy: str(fd, "fieldOfStudy"),
    institution: str(fd, "institution"),
    graduationYear: str(fd, "graduationYear"),
    yearsExperience: str(fd, "yearsExperience"),
    currentEmployer: str(fd, "currentEmployer"),
    linkedin: str(fd, "linkedin"),
    expectedSalary: str(fd, "expectedSalary"),
    availableFrom: str(fd, "availableFrom"),
    cv: fd.get("cv"),
    coverLetter: str(fd, "coverLetter"),
    declaration: str(fd, "declaration") === "true",
    website: str(fd, "website"),
  });
  if (!parsed.success) {
    return { ok: false, message: "Please fix the highlighted fields.", fieldErrors: fieldErrors(parsed.error) };
  }

  // Verify the file signature too: extensions and MIME types can be faked.
  const head = new Uint8Array(await parsed.data.cv.slice(0, 4).arrayBuffer());
  const isPdf = head[0] === 0x25 && head[1] === 0x50 && head[2] === 0x44 && head[3] === 0x46; // %PDF
  const isZip = head[0] === 0x50 && head[1] === 0x4b; // DOCX (zip)
  const isOle = head[0] === 0xd0 && head[1] === 0xcf && head[2] === 0x11 && head[3] === 0xe0; // DOC
  if (!isPdf && !isZip && !isOle) {
    return { ok: false, message: "Please fix the highlighted fields.", fieldErrors: { cv: "This file doesn't look like a valid PDF or Word document" } };
  }

  const { cv, website: _hp, declaration: _d, ...applicant } = parsed.data;
  const type = isPdf ? "application/pdf" : isZip ? "application/vnd.openxmlformats-officedocument.wordprocessingml.document" : "application/msword";
  const ref = reference("APP");
  const saved = await save(
    "application",
    { ...applicant, reference: ref, positionSlug: position.slug, position: position.title, cvName: cv.name, cvSize: cv.size },
    { bytes: Buffer.from(await cv.arrayBuffer()), type, name: cv.name },
  );
  if (!saved) return saveFailed();

  return {
    ok: true,
    reference: ref,
    message: `Thank you, ${parsed.data.firstName}. Your application for ${position.title} has been received.`,
  };
}

export async function subscribeNewsletter(fd: FormData): Promise<ActionResult> {
  if (await rateLimited("newsletter", 5)) {
    return { ok: false, message: "Too many attempts. Please try again later." };
  }
  const parsed = newsletterSchema.safeParse({ email: str(fd, "email"), website: str(fd, "website") });
  if (!parsed.success) {
    return { ok: false, message: "Please enter a valid email.", fieldErrors: fieldErrors(parsed.error) };
  }
  const email = parsed.data.email;
  try {
    const existing = await listSubmissions("subscriber");
    if (existing.some((s) => s.data.email === email)) return { ok: true, reference: reference("NL"), message: "You're already subscribed. Thank you!" };
  } catch {
    // Duplicate check is best-effort.
  }
  if (!(await save("subscriber", { email }))) return saveFailed();
  return { ok: true, reference: reference("NL"), message: "You're subscribed. Welcome aboard!" };
}

export async function submitReview(fd: FormData): Promise<{ ok: boolean; message: string; fieldErrors?: Record<string, string> }> {
  if (await rateLimited("review", 8)) return { ok: false, message: "Too many attempts. Please try again in a few minutes." };
  const parsed = reviewSchema.safeParse({ code: str(fd, "code"), rating: str(fd, "rating"), comment: str(fd, "comment") });
  if (!parsed.success) return { ok: false, message: "Please fix the highlighted fields.", fieldErrors: fieldErrors(parsed.error) };
  const slug = str(fd, "consultantSlug");
  const { profiles } = await getContent();
  const consultant = profiles.find((p) => p.slug === slug);
  if (!consultant) return { ok: false, message: "This consultant no longer exists." };

  // Same answer for an unknown code and a code for someone else: don't reveal which codes exist.
  const client = (await getClients()).find((c) => c.code === parsed.data.code);
  if (!client || client.consultantSlug !== slug) {
    return { ok: false, message: "Please fix the highlighted fields.", fieldErrors: { code: `This code isn't valid for ${consultant.name}. Check it, or ask us for your code.` } };
  }

  try {
    const reviews = await getReviews();
    const previous = reviews.find((r) => r.code === client.code);
    const now = new Date().toISOString();
    const review: Review = {
      id: previous?.id ?? randomUUID(),
      code: client.code,
      consultantSlug: slug,
      name: publicName(client.name),
      rating: parsed.data.rating,
      comment: parsed.data.comment,
      createdAt: previous?.createdAt ?? now,
      updatedAt: previous ? now : undefined,
      hidden: previous?.hidden,
    };
    await saveReviews(previous ? reviews.map((r) => (r.id === previous.id ? review : r)) : [review, ...reviews]);
  } catch (e) {
    if (e instanceof StorageNotConfigured) return { ok: false, message: "Reviews can't be saved right now. Please try again later." };
    console.error("[review] could not save", e);
    return { ok: false, message: "We couldn't save your review. Please try again in a minute." };
  }
  revalidatePath(`/consultants/${slug}`);
  return { ok: true, message: `Thank you! Your review of ${consultant.name} is now on this page.` };
}
