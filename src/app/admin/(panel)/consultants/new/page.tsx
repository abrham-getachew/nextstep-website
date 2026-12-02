import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { isManagementRole, isSubjectRole, rolesOf } from "@/lib/content";
import { getContent } from "@/lib/server/content";
import { AdminHeader } from "../../ui";
import { ProfileForm } from "../profile-form";

export const metadata = { title: "Add person" };

export default async function NewConsultant({ searchParams }: { searchParams: Promise<{ subject?: string; role?: string }> }) {
  const { profiles } = await getContent();
  const sp = await searchParams;
  const role = sp.role ?? sp.subject;
  const taken = profiles.flatMap((p) => rolesOf(p).map((slug) => ({ slug, name: p.name })));
  const management = role ? isManagementRole(role) : false;
  return (
    <>
      <Link href="/admin/consultants" className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-fg">
        <ArrowLeft className="size-4" /> Consultants &amp; management
      </Link>
      <AdminHeader
        title={management ? "Add management staff" : "Add consultant"}
        description="They appear on the Consultants page as soon as you save."
      />
      <ProfileForm taken={taken} defaultRole={role && (isSubjectRole(role) || isManagementRole(role)) ? role : undefined} />
    </>
  );
}
