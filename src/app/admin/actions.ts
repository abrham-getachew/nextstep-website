"use server";

import { revalidatePath } from "next/cache";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { loginSchema, PHOTO_MAX_BYTES, profileSchema, settingsSchema, sniffImage } from "@/lib/admin-validations";
import { subjects } from "@/lib/data";
import { MD_SLUG, toTel, type Profile, type SiteContent } from "@/lib/content";
import { slugify } from "@/lib/utils";
import { authConfigured, checkCredentials, createSessionToken, requireAdmin, SESSION_COOKIE } from "@/lib/server/auth";
import { CONTENT_KEY, getContent } from "@/lib/server/content";
import { deleteMedia, deleteSubmission, kvSet, putMedia, setSubmissionStatus, StorageNotConfigured, type SubmissionStatus } from "@/lib/server/store";
import { fieldErrors } from "@/lib/validations";

export type FormState = { ok?: boolean; message?: string; fieldErrors?: Record<string, string> } | null;

const str = (fd: FormData, k: string) => {
  const v = fd.get(k);
  return typeof v === "string" ? v : "";
};

/* --- login (5 attempts per 15 minutes per IP) --- */
const attempts = new Map<string, number[]>();
async function tooManyAttempts() {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "local";
  const now = Date.now();
  const recent = (attempts.get(ip) ?? []).filter((t) => now - t < 15 * 60_000);
  recent.push(now);
  attempts.set(ip, recent);
  return recent.length > 5;
}

export async function loginAction(_: FormState, fd: FormData): Promise<FormState> {
  if (!authConfigured()) return { message: "Admin login is not set up yet. Add ADMIN_USERNAME, ADMIN_PASSWORD and AUTH_SECRET to the environment." };
  const parsed = loginSchema.safeParse({ username: str(fd, "username"), password: str(fd, "password") });
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };
  if (await tooManyAttempts()) return { message: "Too many attempts. Please wait 15 minutes and try again." };
  if (!checkCredentials(parsed.data.username, parsed.data.password)) return { message: "Wrong username or password." };

  const { token, maxAge } = createSessionToken();
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge,
  });
  redirect("/admin");
}

export async function logoutAction() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/admin/login");
}

/* --- helpers --- */
async function saveContent(next: SiteContent): Promise<FormState | null> {
  try {
    await kvSet(CONTENT_KEY, next);
  } catch (e) {
    if (e instanceof StorageNotConfigured) return { message: e.message };
    console.error("[admin] save failed", e);
    return { message: "Could not save. Please try again." };
  }
  // Rebuild every public page with the new content.
  revalidatePath("/", "layout");
  return null;
}

/* --- site settings --- */
export async function saveSettingsAction(_: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const keys = Object.keys(settingsSchema.shape);
  const parsed = settingsSchema.safeParse(Object.fromEntries(keys.map((k) => [k, str(fd, k)])));
  if (!parsed.success) return { message: "Please fix the highlighted fields.", fieldErrors: fieldErrors(parsed.error) };
  const d = parsed.data;

  const current = await getContent();
  const next: SiteContent = {
    ...current,
    contact: {
      email: d.email.toLowerCase(),
      phones: [d.phone1, d.phone2, d.phone3].filter(Boolean).map((p) => ({ display: p, tel: toTel(p) })),
      address: d.address,
      addressLocal: d.addressLocal,
      mapUrl: d.mapUrl || current.contact.mapUrl,
      hours: d.hours,
    },
    manager: { name: d.managerName, title: d.managerTitle },
    socials: current.socials.map((s) => ({ ...s, url: d[s.key] ?? "" })),
  };
  return (await saveContent(next)) ?? { ok: true, message: "Settings saved. The website is updated." };
}

/* --- consultant profiles --- */
export async function saveProfileAction(_: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = profileSchema.safeParse({
    originalSlug: str(fd, "originalSlug"),
    name: str(fd, "name"),
    positionSlug: str(fd, "positionSlug"),
    isManager: str(fd, "isManager") === "on",
    bio: str(fd, "bio"),
    helpsWith: str(fd, "helpsWith"),
    worksWith: str(fd, "worksWith"),
    showStats: str(fd, "showStats") === "on",
    rating: str(fd, "rating"),
    reviews: str(fd, "reviews"),
    consultations: str(fd, "consultations"),
    removePhoto: str(fd, "removePhoto") === "on",
  });
  if (!parsed.success) return { message: "Please fix the highlighted fields.", fieldErrors: fieldErrors(parsed.error) };
  const d = parsed.data;

  const current = await getContent();
  const existing = current.profiles.find((p) => p.slug === d.originalSlug);
  if (d.originalSlug && !existing) return { message: "This consultant no longer exists." };

  // One consultant per subject.
  const clash = current.profiles.find((p) => p.positionSlug === d.positionSlug && p.slug !== d.originalSlug);
  if (clash) return { message: "Please fix the highlighted fields.", fieldErrors: { positionSlug: `${clash.name} already covers this subject` } };

  // The slug (web address) is set once so links keep working after a name change.
  let slug = existing?.slug ?? slugify(d.name);
  if (!existing) {
    const base = slug;
    for (let i = 2; current.profiles.some((p) => p.slug === slug); i++) slug = `${base}-${i}`;
  }

  // Photo
  let photo = d.removePhoto ? undefined : existing?.photo;
  const file = fd.get("photo");
  if (file instanceof File && file.size > 0) {
    if (file.size > PHOTO_MAX_BYTES) return { message: "Please fix the highlighted fields.", fieldErrors: { photo: "Photo must be 3 MB or smaller" } };
    const bytes = Buffer.from(await file.arrayBuffer());
    const type = sniffImage(bytes.subarray(0, 12));
    if (!type) return { message: "Please fix the highlighted fields.", fieldErrors: { photo: "Use a JPG, PNG or WebP image" } };
    try {
      photo = `/api/media/${await putMedia(bytes, type, file.name.slice(0, 120), true)}`;
    } catch (e) {
      return { message: e instanceof StorageNotConfigured ? e.message : "Could not upload the photo." };
    }
  }

  const subject = subjects.find((s) => s.slug === d.positionSlug)!;
  const profile: Profile = {
    slug,
    name: d.name,
    positionSlug: d.positionSlug,
    alsoHolds: d.isManager ? [MD_SLUG] : [],
    subject: subject.name,
    bio: d.bio,
    helpsWith: d.helpsWith,
    worksWith: d.worksWith,
    stats: d.showStats ? { rating: Number(d.rating), reviews: Number(d.reviews), consultations: Number(d.consultations) } : undefined,
    photo,
  };

  const profiles = existing ? current.profiles.map((p) => (p.slug === existing.slug ? profile : p)) : [...current.profiles, profile];
  // Only one person can be the Managing Director.
  const fixed = d.isManager ? profiles.map((p) => (p.slug === slug ? p : { ...p, alsoHolds: (p.alsoHolds ?? []).filter((s) => s !== MD_SLUG) })) : profiles;

  const err = await saveContent({ ...current, profiles: fixed });
  if (err) return err;

  // Clean up a replaced or removed uploaded photo.
  if (existing?.photo?.startsWith("/api/media/") && existing.photo !== photo) await deleteMedia(existing.photo.split("/").pop()!);

  if (!existing) redirect(`/admin/consultants/${slug}?created=1`);
  return { ok: true, message: "Consultant saved. The website is updated." };
}

export async function deleteProfileAction(fd: FormData) {
  await requireAdmin();
  const slug = str(fd, "slug");
  const current = await getContent();
  const target = current.profiles.find((p) => p.slug === slug);
  if (!target) redirect("/admin/consultants");
  const err = await saveContent({ ...current, profiles: current.profiles.filter((p) => p.slug !== slug) });
  if (!err && target.photo?.startsWith("/api/media/")) await deleteMedia(target.photo.split("/").pop()!);
  redirect("/admin/consultants?deleted=1");
}

/* --- submissions --- */
const STATUSES: SubmissionStatus[] = ["new", "in-progress", "done"];

export async function setStatusAction(fd: FormData) {
  await requireAdmin();
  const status = str(fd, "status") as SubmissionStatus;
  if (!STATUSES.includes(status)) return;
  await setSubmissionStatus(str(fd, "id"), status);
  revalidatePath("/admin", "layout");
}

export async function deleteSubmissionAction(fd: FormData) {
  await requireAdmin();
  await deleteSubmission(str(fd, "id"));
  revalidatePath("/admin", "layout");
}
