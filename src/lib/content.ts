/**
 * Content the admin dashboard can edit, with the original values as defaults.
 * Shared types and pure helpers only: safe to import from client components.
 * Server code reads the live values with `getContent()` from `@/lib/server/content`.
 */
import { company, consultantPhotos, consultantProfiles, leadership, managerContact, socials, subjects, type ConsultantProfile, type SocialKey } from "./data";
import { slugify } from "./utils";

export type Phone = { display: string; tel: string };

export type Profile = ConsultantProfile & {
  /** Photo URL: a file in /public or an uploaded image (/api/media/...). */
  photo?: string;
};

/** A vacancy posted from the admin. It points at a role in the job description manual, so applying reuses that role's form. */
export type Job = {
  id: string;
  positionSlug: string;
  /** Optional custom heading, e.g. "Mathematics teacher trainer (Grade 5–8)". Defaults to the role title. */
  title: string;
  openings: number;
  employmentType: "Full-time" | "Part-time" | "Contract";
  location: string;
  /** YYYY-MM-DD, last day to apply. Empty: open until filled. */
  deadline: string;
  summary: string;
  open: boolean;
  postedAt: string;
};

/** News posted from the admin, shown on /announcements and the homepage. */
export type Announcement = {
  id: string;
  title: string;
  body: string;
  /** Photo or flyer: an uploaded image (/api/media/...). */
  photo?: string;
  /** Optional button. `linkUrl` is a full https:// address or a page on this site such as /contact. */
  linkLabel: string;
  linkUrl: string;
  /** YYYY-MM-DD, last day it is shown. Empty: no end date. */
  until: string;
  pinned: boolean;
  published: boolean;
  postedAt: string;
};

export type SiteContent = {
  contact: {
    email: string;
    phones: Phone[];
    address: string;
    addressLocal: string;
    mapUrl: string;
    hours: string;
  };
  manager: { name: string; title: string };
  socials: { key: SocialKey; label: string; url: string }[];
  profiles: Profile[];
  jobs: Job[];
  announcements: Announcement[];
  /** Which client update (see `applyClientUpdates`) this content already includes. */
  revision?: number;
  /** Slugs of built-in specialists already added once, so deleting one in the admin is permanent. */
  seeded?: string[];
};

export const defaultContent: SiteContent = {
  contact: {
    email: company.email,
    phones: company.phones,
    address: company.address,
    addressLocal: company.addressLocal,
    mapUrl: company.mapUrl,
    hours: company.hours,
  },
  manager: { name: managerContact.name, title: managerContact.title },
  socials,
  profiles: consultantProfiles.map((p) => ({ ...p, photo: consultantPhotos[p.positionSlug]?.src })),
  jobs: [],
  announcements: [],
  revision: 3,
  seeded: consultantProfiles.map((p) => p.slug),
};

/** Ethiopian numbers: "0911 72 24 43" -> "+251911722443". International numbers are kept as typed. */
export function toTel(display: string) {
  const digits = display.replace(/[^\d+]/g, "");
  if (digits.startsWith("+")) return digits;
  if (digits.startsWith("251")) return `+${digits}`;
  if (digits.startsWith("0")) return `+251${digits.slice(1)}`;
  return digits;
}

export const MD_SLUG = "managing-director-general-manager";

export const profileForPosition = (profiles: Profile[], positionSlug: string) =>
  profiles.find((p) => p.positionSlug === positionSlug || p.alsoHolds?.includes(positionSlug));

export const activeSocials = (content: Pick<SiteContent, "socials">) => content.socials.filter((s) => s.url);

/** Contact block for the manager: everything is routed through them. */
export const managerOf = (content: SiteContent) => ({
  name: content.manager.name,
  title: content.manager.title,
  phones: content.contact.phones,
  email: content.contact.email,
});
export type ManagerInfo = ReturnType<typeof managerOf>;

/** Management roles (from the leadership structure), in order of seniority. */
export const managementRoles = leadership.map((r) => ({ slug: slugify(r.title), title: r.title }));
export const isManagementRole = (slug: string) => managementRoles.some((r) => r.slug === slug);
export const isSubjectRole = (slug: string) => subjects.some((s) => s.slug === slug);

/** Every role a person holds: their main role plus any extra management role. */
export const rolesOf = (p: Profile) => [p.positionSlug, ...(p.alsoHolds ?? [])];

/** People in management, in order of seniority, with the management role they hold. */
export function managementTeam(profiles: Profile[]) {
  return managementRoles.flatMap((r) => {
    const p = profiles.find((x) => rolesOf(x).includes(r.slug));
    return p ? [{ profile: p, role: r }] : [];
  });
}

/** Values the site shipped with before the client's December 2026 document. */
const BEFORE = {
  email: "tbbkal@gmail.com",
  address: "YZ Building, 2nd Floor, Tor Hailoch, Addis Ababa, Ethiopia",
  telegram: "https://t.me/+251911722443",
  facebook: "",
  name: "Tilahun Belayneh",
  bioStart: "Tilahun Belayneh is the Managing Director of Nextstep Education Consultancy and its Mathematics Education Consultant.",
};

/**
 * Brings content saved earlier in the admin up to date with the client's document.
 * Only values nobody changed are replaced, and each update happens once: anything saved afterwards wins.
 * A specialist whose subject is already taken by someone else is added as soon as that subject is free.
 */
export function applyClientUpdates(saved: SiteContent): SiteContent {
  const next = { ...saved };
  const def = defaultContent;

  if ((saved.revision ?? 1) < 2) {
    const swap = (value: string, before: string, after: string) => (value === before ? after : value);
    next.contact = {
      ...saved.contact,
      email: swap(saved.contact.email, BEFORE.email, def.contact.email),
      address: swap(saved.contact.address, BEFORE.address, def.contact.address),
    };
    next.manager = { ...saved.manager, name: swap(saved.manager.name, BEFORE.name, def.manager.name) };
    next.socials = saved.socials.map((s) => {
      const after = def.socials.find((d) => d.key === s.key)?.url ?? s.url;
      return s.key === "telegram" || s.key === "facebook" ? { ...s, url: swap(s.url, BEFORE[s.key], after) } : s;
    });
    const md = def.profiles.find((p) => p.slug === "tilahun-belayneh")!;
    next.profiles = saved.profiles.map((p) =>
      p.slug === md.slug
        ? {
            ...p,
            name: swap(p.name, BEFORE.name, md.name),
            bio: p.bio[0]?.startsWith(BEFORE.bioStart) ? md.bio : p.bio,
            qualifications: p.qualifications ?? md.qualifications,
          }
        : p,
    );
  }
  if ((saved.revision ?? 1) < 3) {
    // The specialists' photos arrived after their profiles.
    next.profiles = next.profiles.map((p) => (p.photo ? p : { ...p, photo: def.profiles.find((d) => d.slug === p.slug)?.photo }));
    next.revision = 3;
  }

  // Tilahun was always built in, so is never added back after a delete.
  const seeded = new Set([...(saved.seeded ?? []), "tilahun-belayneh"]);
  const held = new Set(next.profiles.flatMap(rolesOf));
  const slugs = new Set(next.profiles.map((p) => p.slug));
  const added = def.profiles.filter((p) => !seeded.has(p.slug) && !slugs.has(p.slug) && !held.has(p.positionSlug));
  next.profiles = [...next.profiles, ...added];
  next.seeded = [...seeded, ...added.map((p) => p.slug)];
  return next;
}

/** Today's date in Addis Ababa, YYYY-MM-DD. */
const addisToday = () => new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Addis_Ababa" });

/** Open vacancies whose deadline has not passed (Addis Ababa date). */
export function openJobs(jobs: Job[], today = addisToday()) {
  return jobs.filter((j) => j.open && (!j.deadline || j.deadline >= today));
}

/** Announcements visitors can see now: pinned first, then newest. */
export function liveAnnouncements(list: Announcement[], today = addisToday()) {
  return list
    .filter((a) => a.published && (!a.until || a.until >= today))
    .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.postedAt.localeCompare(a.postedAt));
}

export const formatPosted = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Addis_Ababa" });
