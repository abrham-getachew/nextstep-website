import { activeSocials, type SiteContent } from "@/lib/content";
import { company, services, subjects } from "@/lib/data";
import { siteUrl } from "@/lib/site-url";

/**
 * Business details in the format Google reads (schema.org JSON-LD): name, address, phone, social pages.
 * Built from the live admin settings, so a change in the admin also updates what Google sees.
 */
export function OrganizationSchema({ content }: { content: SiteContent }) {
  const { contact } = content;
  const data = {
    "@context": "https://schema.org",
    "@type": ["EducationalOrganization", "LocalBusiness"],
    "@id": `${siteUrl}/#organization`,
    name: company.name,
    alternateName: company.shortName,
    slogan: company.tagline,
    description: company.description,
    url: siteUrl,
    logo: `${siteUrl}/logo-original.jpg`,
    image: `${siteUrl}/logo-original.jpg`,
    email: contact.email,
    telephone: contact.phones[0]?.tel,
    address: {
      "@type": "PostalAddress",
      streetAddress: contact.address.split(",").slice(0, 3).join(",").trim(),
      addressLocality: "Addis Ababa",
      addressCountry: "ET",
    },
    hasMap: contact.mapUrl,
    areaServed: { "@type": "Country", name: "Ethiopia" },
    founder: { "@type": "Person", name: content.manager.name, jobTitle: content.manager.title },
    knowsAbout: [...services.map((s) => s.name), ...subjects.map((s) => `${s.name} education`)],
    sameAs: activeSocials(content).map((s) => s.url),
  };
  return (
    <script
      type="application/ld+json"
      // "<" is escaped so text typed in the admin can never close the script tag.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
