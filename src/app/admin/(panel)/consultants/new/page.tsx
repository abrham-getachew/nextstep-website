import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { subjects } from "@/lib/data";
import { getContent } from "@/lib/server/content";
import { AdminHeader } from "../../ui";
import { ProfileForm } from "../profile-form";

export const metadata = { title: "Add consultant" };

export default async function NewConsultant({ searchParams }: { searchParams: Promise<{ subject?: string }> }) {
  const { profiles } = await getContent();
  const subject = (await searchParams).subject;
  const taken = profiles.map((p) => ({ slug: p.positionSlug, name: p.name }));
  return (
    <>
      <Link href="/admin/consultants" className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-fg">
        <ArrowLeft className="size-4" /> Consultants
      </Link>
      <AdminHeader title="Add consultant" description="They appear on the Consultants page as soon as you save." />
      <ProfileForm taken={taken} defaultSubject={subjects.some((s) => s.slug === subject) ? subject : undefined} />
    </>
  );
}
