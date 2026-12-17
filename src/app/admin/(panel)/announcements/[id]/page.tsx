import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink, Trash2 } from "lucide-react";
import { liveAnnouncements } from "@/lib/content";
import { getContent } from "@/lib/server/content";
import { deleteAnnouncementAction } from "../../../actions";
import { ConfirmAction } from "../../confirm-action";
import { AdminHeader } from "../../ui";
import { AnnouncementForm } from "../announcement-form";

export const metadata = { title: "Edit announcement" };

export default async function EditAnnouncement({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const item = (await getContent()).announcements.find((a) => a.id === id);
  if (!item) notFound();
  const isLive = liveAnnouncements([item]).length > 0;
  return (
    <>
      <Link href="/admin/announcements" className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-fg">
        <ArrowLeft className="size-4" /> Announcements
      </Link>
      <AdminHeader
        title="Edit announcement"
        description="Untick “Published” to take it off the website without deleting it."
        actions={
          <>
            {isLive && (
              <a
                href={`/announcements/${item.id}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-line bg-card px-4 py-2 text-sm font-semibold hover:border-gold-400"
              >
                <ExternalLink className="size-4" /> View on website
              </a>
            )}
            <ConfirmAction
              action={deleteAnnouncementAction}
              fields={{ id: item.id }}
              confirm="Delete this announcement? This cannot be undone."
              className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-500/10 dark:text-red-300"
            >
              <Trash2 className="size-4" /> Delete
            </ConfirmAction>
          </>
        }
      />
      <AnnouncementForm item={item} />
    </>
  );
}
