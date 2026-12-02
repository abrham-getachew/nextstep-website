/**
 * Content the admin dashboard can edit, with the original values as defaults.
 * Shared types and pure helpers only: safe to import from client components.
 * Server code reads the live values with `getContent()` from `@/lib/server/content`.
 */
import { company, consultantPhotos, consultantProfiles, managerContact, socials, type ConsultantProfile, type SocialKey } from "./data";

export type Phone = { display: string; tel: string };

export type Profile = ConsultantProfile & {
  /** Photo URL: a file in /public or an uploaded image (/api/media/...). */
  photo?: string;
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
