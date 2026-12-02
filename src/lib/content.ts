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

/** Open vacancies whose deadline has not passed (Addis Ababa date). */
export function openJobs(jobs: Job[], today = new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Addis_Ababa" })) {
  return jobs.filter((j) => j.open && (!j.deadline || j.deadline >= today));
}
