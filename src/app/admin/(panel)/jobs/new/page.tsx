import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AdminHeader } from "../../ui";
import { JobForm } from "../job-form";
import { roleGroups } from "../roles";

export const metadata = { title: "Post a vacancy" };

export default function NewJob() {
  return (
    <>
      <Link href="/admin/jobs" className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-fg">
        <ArrowLeft className="size-4" /> Job vacancies
      </Link>
      <AdminHeader title="Post a vacancy" description="It appears on the Careers page as soon as you save." />
      <JobForm groups={roleGroups} />
    </>
  );
}
