import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AdminHeader } from "../../ui";
import { AnnouncementForm } from "../announcement-form";

export const metadata = { title: "New announcement" };

export default function NewAnnouncement() {
  return (
    <>
      <Link href="/admin/announcements" className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-fg">
        <ArrowLeft className="size-4" /> Announcements
      </Link>
      <AdminHeader title="New announcement" description="It appears on the website as soon as you post it." />
      <AnnouncementForm />
    </>
  );
}
