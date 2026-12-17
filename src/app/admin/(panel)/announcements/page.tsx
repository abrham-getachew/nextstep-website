import Link from "next/link";
import { CalendarClock, Megaphone, Pencil, Pin, Plus } from "lucide-react";
import { buttonClasses } from "@/components/ui/button";
import { formatPosted, liveAnnouncements } from "@/lib/content";
import { getContent } from "@/lib/server/content";
import { FlashToast } from "../flash-toast";
import { AdminHeader, EmptyState } from "../ui";

export const metadata = { title: "Announcements" };

type Search = { created?: string; draft?: string; deleted?: string };

export default async function AnnouncementsAdmin({ searchParams }: { searchParams: Promise<Search> }) {
  const [{ announcements }, sp] = await Promise.all([getContent(), searchParams]);
  const live = new Set(liveAnnouncements(announcements).map((a) => a.id));
  const flash = sp.created
    ? "Announcement posted. It is on the website now."
    : sp.draft
      ? "Draft saved. Visitors can't see it yet."
      : sp.deleted
        ? "Announcement deleted."
        : undefined;

  return (
    <>
      <FlashToast message={flash} />
      <AdminHeader
        title="Announcements"
        description="News you post appears on the Announcements page. The latest three also show on the homepage."
        actions={
          <Link href="/admin/announcements/new" className={buttonClasses({ variant: "gold" })}>
            <Plus className="size-4" /> New announcement
          </Link>
        }
      />
      {announcements.length === 0 ? (
        <EmptyState>No announcements yet. Post one and it appears on the website straight away.</EmptyState>
      ) : (
        <ul className="grid gap-4">
          {announcements.map((a) => {
            const isLive = live.has(a.id);
            return (
              <li key={a.id}>
                <Link href={`/admin/announcements/${a.id}`} className="group flex items-center gap-4 rounded-3xl border border-line bg-card p-5 hover:border-gold-400">
                  {a.photo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={a.photo} alt="" className="size-14 shrink-0 rounded-xl object-cover" />
                  ) : (
                    <span className="grid size-14 shrink-0 place-items-center rounded-xl bg-subtle text-muted">
                      <Megaphone className="size-5" />
                    </span>
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="min-w-0 font-semibold break-words">{a.title}</span>
                      <span
                        className={
                          isLive
                            ? "rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] font-bold text-emerald-800 dark:text-emerald-300"
                            : "rounded-full bg-subtle px-2 py-0.5 text-[11px] font-bold text-muted"
                        }
                      >
                        {isLive ? "Live" : a.published ? "Ended" : "Draft"}
                      </span>
                    </span>
                    <span className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
                      {a.published && <span>Posted {formatPosted(a.postedAt)}</span>}
                      {a.pinned && (
                        <span className="flex items-center gap-1">
                          <Pin className="size-3.5" /> Pinned
                        </span>
                      )}
                      {a.until && (
                        <span className="flex items-center gap-1">
                          <CalendarClock className="size-3.5" /> Shown until {a.until}
                        </span>
                      )}
                    </span>
                  </span>
                  <Pencil className="size-4 shrink-0 text-muted group-hover:text-gold-600" />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
