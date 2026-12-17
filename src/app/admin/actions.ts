"use server";

import { revalidatePath } from "next/cache";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { randomUUID } from "node:crypto";
import { announcementSchema, clientSchema, jobSchema, loginSchema, PHOTO_MAX_BYTES, profileSchema, settingsSchema, sniffImage } from "@/lib/admin-validations";
import { getPosition, subjects } from "@/lib/data";
import { MD_SLUG, rolesOf, toTel, type Announcement, type Job, type Profile, type SiteContent } from "@/lib/content";
import { getClients, getReviews, newClientCode, saveClients, saveReviews } from "@/lib/server/reviews";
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

/** Stores the form's "photo" file, if one was chosen, and returns its public URL. */
async function uploadPhoto(fd: FormData): Promise<{ url?: string; error?: FormState }> {
  const file = fd.get("photo");
  if (!(file instanceof File) || file.size === 0) return {};
  const invalid = (photo: string) => ({ error: { message: "Please fix the highlighted fields.", fieldErrors: { photo } } });
  if (file.size > PHOTO_MAX_BYTES) return invalid("Photo must be 3 MB or smaller");
  const bytes = Buffer.from(await file.arrayBuffer());
  const type = sniffImage(bytes.subarray(0, 12));
  if (!type) return invalid("Use a JPG, PNG or WebP image");
  try {
    return { url: `/api/media/${await putMedia(bytes, type, file.name.slice(0, 120), true)}` };
  } catch (e) {
    return { error: { message: e instanceof StorageNotConfigured ? e.message : "Could not upload the photo." } };
  }
}

/** Removes an uploaded photo; files in /public are left alone. */
async function deleteUploaded(photo: string | undefined) {
  if (photo?.startsWith("/api/media/")) await deleteMedia(photo.split("/").pop()!);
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
    extraRole: str(fd, "extraRole"),
    bio: str(fd, "bio"),
    qualifications: str(fd, "qualifications"),
    helpsWith: str(fd, "helpsWith"),
    worksWith: str(fd, "worksWith"),
    showStats: str(fd, "showStats") === "on",
    consultations: str(fd, "consultations"),
    removePhoto: str(fd, "removePhoto") === "on",
  });
  if (!parsed.success) return { message: "Please fix the highlighted fields.", fieldErrors: fieldErrors(parsed.error) };
  const d = parsed.data;

  const current = await getContent();
  const existing = current.profiles.find((p) => p.slug === d.originalSlug);
  if (d.originalSlug && !existing) return { message: "This person no longer exists." };

  // One person per role: one consultant per subject, one person per management role.
  const others = current.profiles.filter((p) => p.slug !== d.originalSlug);
  const holder = (role: string) => others.find((p) => rolesOf(p).includes(role));
  const mainClash = holder(d.positionSlug);
  if (mainClash) return { message: "Please fix the highlighted fields.", fieldErrors: { positionSlug: `${mainClash.name} already holds this role` } };
  const extraClash = d.extraRole ? holder(d.extraRole) : undefined;
  if (extraClash) return { message: "Please fix the highlighted fields.", fieldErrors: { extraRole: `${extraClash.name} already holds this role` } };

  // Consultations can't be fewer than the reviews clients have left.
  if (d.showStats && existing) {
    const reviewCount = (await getReviews()).filter((r) => r.consultantSlug === existing.slug).length;
    if (Number(d.consultations) < reviewCount)
      return {
        message: "Please fix the highlighted fields.",
        fieldErrors: { consultations: `Must be at least ${reviewCount}: clients have left ${reviewCount} review${reviewCount === 1 ? "" : "s"}` },
      };
  }

  // The slug (web address) is set once so links keep working after a name change.
  let slug = existing?.slug ?? slugify(d.name);
  if (!existing) {
    const base = slug;
    for (let i = 2; current.profiles.some((p) => p.slug === slug); i++) slug = `${base}-${i}`;
  }

  const upload = await uploadPhoto(fd);
  if (upload.error) return upload.error;
  const photo = upload.url ?? (d.removePhoto ? undefined : existing?.photo);

  const subject = subjects.find((s) => s.slug === d.positionSlug);
  const profile: Profile = {
    slug,
    name: d.name,
    positionSlug: d.positionSlug,
    alsoHolds: d.extraRole ? [d.extraRole] : [],
    subject: subject?.name,
    bio: d.bio,
    qualifications: d.qualifications,
    helpsWith: d.helpsWith,
    worksWith: d.worksWith,
    stats: d.showStats ? { consultations: Number(d.consultations) } : undefined,
    photo,
  };

  const profiles = existing ? current.profiles.map((p) => (p.slug === existing.slug ? profile : p)) : [...current.profiles, profile];
  // The Managing Director's name is also the contact name shown across the site.
  const manager = rolesOf(profile).includes(MD_SLUG) ? { ...current.manager, name: profile.name } : current.manager;

  const err = await saveContent({ ...current, manager, profiles });
  if (err) return err;

  // Clean up a replaced or removed uploaded photo.
  if (existing?.photo !== photo) await deleteUploaded(existing?.photo);

  if (!existing) redirect(`/admin/consultants?created=${encodeURIComponent(profile.name)}`);
  return { ok: true, message: "Saved. The website is updated." };
}

export async function deleteProfileAction(fd: FormData) {
  await requireAdmin();
  const slug = str(fd, "slug");
  const current = await getContent();
  const target = current.profiles.find((p) => p.slug === slug);
  if (!target) redirect("/admin/consultants");
  const err = await saveContent({ ...current, profiles: current.profiles.filter((p) => p.slug !== slug) });
  if (!err) await deleteUploaded(target.photo);
  if (!err) {
    // Their review codes and reviews belong to them only.
    const [clients, reviews] = await Promise.all([getClients(), getReviews()]);
    if (clients.some((c) => c.consultantSlug === slug)) await saveClients(clients.filter((c) => c.consultantSlug !== slug));
    if (reviews.some((r) => r.consultantSlug === slug)) await saveReviews(reviews.filter((r) => r.consultantSlug !== slug));
  }
  redirect(`/admin/consultants?deleted=${encodeURIComponent(target.name)}`);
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

/* --- job vacancies --- */
export async function saveJobAction(_: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = jobSchema.safeParse({
    id: str(fd, "id"),
    positionSlug: str(fd, "positionSlug"),
    title: str(fd, "title"),
    openings: str(fd, "openings"),
    employmentType: str(fd, "employmentType"),
    location: str(fd, "location"),
    deadline: str(fd, "deadline"),
    summary: str(fd, "summary"),
    open: str(fd, "open") === "on",
  });
  if (!parsed.success) return { message: "Please fix the highlighted fields.", fieldErrors: fieldErrors(parsed.error) };
  const d = parsed.data;
  const current = await getContent();
  const existing = d.id ? current.jobs.find((j) => j.id === d.id) : undefined;
  if (d.id && !existing) return { message: "This vacancy no longer exists." };

  const job: Job = {
    id: existing?.id ?? randomUUID().slice(0, 8),
    positionSlug: d.positionSlug,
    title: d.title === getPosition(d.positionSlug)?.title ? "" : d.title,
    openings: d.openings,
    employmentType: d.employmentType,
    location: d.location,
    deadline: d.deadline,
    summary: d.summary,
    open: d.open,
    postedAt: existing?.postedAt ?? new Date().toISOString(),
  };
  const jobs = existing ? current.jobs.map((j) => (j.id === existing.id ? job : j)) : [job, ...current.jobs];
  const err = await saveContent({ ...current, jobs });
  if (err) return err;
  if (!existing) redirect(`/admin/jobs?created=${encodeURIComponent(job.title || getPosition(job.positionSlug)!.title)}`);
  return { ok: true, message: "Vacancy saved. The Careers page is updated." };
}

export async function deleteJobAction(fd: FormData) {
  await requireAdmin();
  const id = str(fd, "id");
  const current = await getContent();
  if (current.jobs.some((j) => j.id === id)) await saveContent({ ...current, jobs: current.jobs.filter((j) => j.id !== id) });
  redirect("/admin/jobs?deleted=1");
}

/* --- announcements --- */
export async function saveAnnouncementAction(_: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = announcementSchema.safeParse({
    id: str(fd, "id"),
    title: str(fd, "title"),
    body: str(fd, "body"),
    linkLabel: str(fd, "linkLabel"),
    linkUrl: str(fd, "linkUrl"),
    until: str(fd, "until"),
    pinned: str(fd, "pinned") === "on",
    published: str(fd, "published") === "on",
    removePhoto: str(fd, "removePhoto") === "on",
  });
  if (!parsed.success) return { message: "Please fix the highlighted fields.", fieldErrors: fieldErrors(parsed.error) };
  const { removePhoto, ...d } = parsed.data;
  const current = await getContent();
  const existing = d.id ? current.announcements.find((a) => a.id === d.id) : undefined;
  if (d.id && !existing) return { message: "This announcement no longer exists." };

  const upload = await uploadPhoto(fd);
  if (upload.error) return upload.error;

  const item: Announcement = {
    ...d,
    id: existing?.id ?? randomUUID().slice(0, 8),
    photo: upload.url ?? (removePhoto ? undefined : existing?.photo),
    // A draft gets its date when it is first published.
    postedAt: existing?.published ? existing.postedAt : new Date().toISOString(),
  };
  const announcements = existing ? current.announcements.map((a) => (a.id === existing.id ? item : a)) : [item, ...current.announcements];
  const err = await saveContent({ ...current, announcements });
  if (err) return err;
  if (existing?.photo !== item.photo) await deleteUploaded(existing?.photo);
  if (!existing) redirect(`/admin/announcements?${item.published ? "created" : "draft"}=1`);
  return { ok: true, message: item.published ? "Saved. The website is updated." : "Saved as a draft. Visitors can't see it." };
}

export async function deleteAnnouncementAction(fd: FormData) {
  await requireAdmin();
  const id = str(fd, "id");
  const current = await getContent();
  const target = current.announcements.find((a) => a.id === id);
  if (!target) redirect("/admin/announcements");
  const err = await saveContent({ ...current, announcements: current.announcements.filter((a) => a.id !== id) });
  if (!err) await deleteUploaded(target.photo);
  redirect(err ? "/admin/announcements" : "/admin/announcements?deleted=1");
}

/* --- clients, review codes and reviews --- */
export type ClientFormState = (NonNullable<FormState> & { code?: string }) | null;

export async function addClientAction(_: ClientFormState, fd: FormData): Promise<ClientFormState> {
  await requireAdmin();
  const parsed = clientSchema.safeParse({ name: str(fd, "name"), consultantSlug: str(fd, "consultantSlug") });
  if (!parsed.success) return { message: "Please fix the highlighted fields.", fieldErrors: fieldErrors(parsed.error) };
  const { profiles } = await getContent();
  const consultant = profiles.find((p) => p.slug === parsed.data.consultantSlug);
  if (!consultant) return { message: "Please fix the highlighted fields.", fieldErrors: { consultantSlug: "Choose a consultant" } };
  try {
    const clients = await getClients();
    const code = newClientCode(new Set(clients.map((c) => c.code)));
    await saveClients([{ code, name: parsed.data.name, consultantSlug: consultant.slug, createdAt: new Date().toISOString() }, ...clients]);
    revalidatePath("/admin/reviews");
    return { ok: true, code, message: `Review code ${code} created for ${parsed.data.name}. Give it to them so they can rate ${consultant.name}.` };
  } catch (e) {
    return { message: e instanceof StorageNotConfigured ? e.message : "Could not save. Please try again." };
  }
}

export async function deleteClientAction(fd: FormData) {
  await requireAdmin();
  const code = str(fd, "code");
  await saveClients((await getClients()).filter((c) => c.code !== code));
  revalidatePath("/admin/reviews");
}

export async function setReviewHiddenAction(fd: FormData) {
  await requireAdmin();
  const id = str(fd, "id");
  const hidden = str(fd, "hidden") === "1";
  await saveReviews((await getReviews()).map((r) => (r.id === id ? { ...r, hidden } : r)));
  revalidatePath("/", "layout");
}

export async function deleteReviewAction(fd: FormData) {
  await requireAdmin();
  const id = str(fd, "id");
  await saveReviews((await getReviews()).filter((r) => r.id !== id));
  revalidatePath("/", "layout");
}
