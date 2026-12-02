import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { getContent } from "@/lib/server/content";
import { AdminHeader } from "../../ui";
import { DeleteProfile } from "../delete-profile";
import { ProfileForm } from "../profile-form";

export const metadata = { title: "Edit consultant" };

export default async function EditConsultant({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ created?: string }> }) {
  const { slug } = await params;
  const { profiles } = await getContent();
  const profile = profiles.find((p) => p.slug === slug);
  if (!profile) notFound();
  const created = (await searchParams).created;
  const taken = profiles.filter((p) => p.slug !== slug).map((p) => ({ slug: p.positionSlug, name: p.name }));

  return (
    <>
      <Link href="/admin/consultants" className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-fg">
        <ArrowLeft className="size-4" /> Consultants
      </Link>
      <AdminHeader
        title={profile.name}
        description={created ? "Consultant added. The website is updated." : "Changes appear on the website as soon as you save."}
        actions={
          <>
            <a
              href={`/consultants/${profile.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-line bg-card px-4 py-2 text-sm font-semibold hover:border-gold-400"
            >
              <ExternalLink className="size-4" /> View on website
            </a>
            <DeleteProfile slug={profile.slug} name={profile.name} />
          </>
        }
      />
      <ProfileForm profile={profile} taken={taken} />
    </>
  );
}
