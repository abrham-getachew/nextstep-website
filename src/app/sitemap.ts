import type { MetadataRoute } from "next";
import { liveAnnouncements } from "@/lib/content";
import { positions } from "@/lib/data";
import { getContent } from "@/lib/server/content";
import { siteUrl } from "@/lib/site-url";

const base = siteUrl;

/** Every public page, including the people and announcements added in the admin. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { profiles, announcements } = await getContent();
  const pages = ["", "/about", "/departments", "/consultants", "/services", "/careers", "/announcements", "/contact"];
  return [
    ...pages.map((p) => ({ url: `${base}${p}`, changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.8 })),
    ...profiles.map((p) => ({ url: `${base}/consultants/${p.slug}`, changeFrequency: "monthly" as const, priority: 0.7 })),
    ...liveAnnouncements(announcements).map((a) => ({ url: `${base}/announcements/${a.id}`, lastModified: a.postedAt, changeFrequency: "monthly" as const, priority: 0.6 })),
    ...positions.map((p) => ({ url: `${base}/careers/${p.slug}`, changeFrequency: "monthly" as const, priority: 0.5 })),
  ];
}
