import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans, IBM_Plex_Serif } from "next/font/google";
import { Providers } from "@/components/providers";
import { SiteChrome } from "@/components/site-chrome";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { company } from "@/lib/data";
import { siteUrl } from "@/lib/site-url";
import "./globals.css";

// Every page shows content the admin can edit (the footer alone has the contact details), so render on
// request: a save in the dashboard is visible on the next page load, with no stale cached copies.
export const dynamic = "force-dynamic";

// Sober, institutional pairing: IBM Plex Sans for UI/body, Plex Serif for headings.
const plexSans = IBM_Plex_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-plex-sans", display: "swap" });
const plexSerif = IBM_Plex_Serif({ subsets: ["latin"], weight: ["400", "500", "600"], style: ["normal", "italic"], variable: "--font-plex-serif", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  // The homepage title names the city and country people search for.
  title: { default: `${company.name} · Education consultants in Addis Ababa, Ethiopia`, template: `%s · ${company.name}` },
  alternates: { canonical: "/" },
  description: company.description,
  keywords: [
    "education consultancy Ethiopia",
    "education consultant Addis Ababa",
    "Nextstep Education Consultancy",
    "curriculum development",
    "teacher training",
    "assessment design",
    "school improvement",
    "subject specialists",
  ],
  // Set GOOGLE_SITE_VERIFICATION in Vercel to verify the site in Google Search Console with an HTML tag.
  verification: process.env.GOOGLE_SITE_VERIFICATION ? { google: process.env.GOOGLE_SITE_VERIFICATION } : undefined,
  openGraph: { type: "website", locale: "en_ET", url: "/", siteName: company.name, title: company.name, description: company.description, images: ["/logo-original.jpg"] },
  icons: { icon: "/icon.svg" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fbfaf6" },
    { media: "(prefers-color-scheme: dark)", color: "#060c1d" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${plexSans.variable} ${plexSerif.variable}`}>
      <body className="min-h-dvh">
        <Providers>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:rounded-full focus:bg-gold-400 focus:px-4 focus:py-2 focus:text-navy-950"
          >
            Skip to content
          </a>
          <SiteChrome header={<SiteHeader />} footer={<SiteFooter />}>
            {children}
          </SiteChrome>
        </Providers>
      </body>
    </html>
  );
}
