import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink, Trash2 } from "lucide-react";
import { getContent } from "@/lib/server/content";
import { deleteJobAction } from "../../../actions";
import { ConfirmAction } from "../../confirm-action";
import { AdminHeader } from "../../ui";
import { JobForm } from "../job-form";
import { roleGroups } from "../roles";

export const metadata = { title: "Edit vacancy" };

export default async function EditJob({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const job = (await getContent()).jobs.find((j) => j.id === id);
  if (!job) notFound();
  return (
    <>
      <Link href="/admin/jobs" className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-fg">
        <ArrowLeft className="size-4" /> Job vacancies
      </Link>
      <AdminHeader
        title="Edit vacancy"
        description="Untick “Published” to take it off the website without deleting it."
        actions={
          <>
            <a
              href="/careers#vacancies"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-line bg-card px-4 py-2 text-sm font-semibold hover:border-gold-400"
            >
              <ExternalLink className="size-4" /> View on website
            </a>
            <ConfirmAction
              action={deleteJobAction}
              fields={{ id: job.id }}
              confirm="Delete this vacancy? This cannot be undone. Applications already received are kept."
              className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-500/10 dark:text-red-300"
            >
              <Trash2 className="size-4" /> Delete
            </ConfirmAction>
          </>
        }
      />
      <JobForm job={job} groups={roleGroups} />
    </>
  );
}
