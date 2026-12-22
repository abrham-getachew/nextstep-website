/** The company's own domain, bought December 2026. */
export const PRODUCTION_URL = "https://www.nextstepeducationconsultancy.com";

/**
 * Public address of the site, used for Google (canonical links, sitemap) and share previews.
 * NEXT_PUBLIC_SITE_URL overrides it; Vercel previews and local runs use their own address.
 */
export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_ENV === "production"
    ? PRODUCTION_URL
    : process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : "http://localhost:3000");
