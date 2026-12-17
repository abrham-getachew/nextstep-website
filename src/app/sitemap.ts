import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site-url";
import { positions } from "@/lib/data";

const base = siteUrl;

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/about", "/departments", "/consultants", "/services", "/careers", "/announcements", "/contact"];
  return [
    ...pages.map((p) => ({ url: `${base}${p}`, changeFrequency: "monthly" as const, priority: p === "" ? 1 : 0.8 })),
    ...positions.map((p) => ({ url: `${base}/careers/${p.slug}`, changeFrequency: "monthly" as const, priority: 0.6 })),
  ];
}
