"use server";

import { headers } from "next/headers";
import { getPosition } from "@/lib/data";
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

  // TODO: persist to a database / CRM and notify the team (and the requested consultant) by email.
  console.info("[contact] new consultation request", { ...parsed.data, message: `${parsed.data.message.length} chars` });

  return {
    ok: true,
    reference: reference("REQ"),
    message: parsed.data.consultant
      ? `Thank you, ${parsed.data.fullName.split(" ")[0]}! ${parsed.data.consultant} will contact you within 2 working days.`
      : `Thank you, ${parsed.data.fullName.split(" ")[0]}! A consultant will contact you within 2 working days.`,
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

  // TODO: store the CV in object storage and the application in a database.
  console.info("[apply] new application", {
    position: position.title,
    name: `${parsed.data.firstName} ${parsed.data.lastName}`,
    cv: `${parsed.data.cv.name} (${parsed.data.cv.size} bytes)`,
  });

  return {
    ok: true,
    reference: reference("APP"),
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
  return { ok: true, reference: reference("NL"), message: "You're subscribed. Welcome aboard!" };
}
