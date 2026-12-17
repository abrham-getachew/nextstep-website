import Link from "next/link";
import { ArrowRight, Pin } from "lucide-react";
import { formatPosted, type Announcement } from "@/lib/content";

export function AnnouncementCard({ item }: { item: Announcement }) {
  return (
    <Link
      href={`/announcements/${item.id}`}
      className="group flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-card transition-[transform,border-color,box-shadow] duration-200 ease-out-strong hover:-translate-y-1 hover:border-gold-400 hover:shadow-lg hover:shadow-navy-950/5"
    >
      {item.photo && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={item.photo} alt="" loading="lazy" className="aspect-[16/9] w-full border-b border-line bg-subtle object-cover" />
      )}
      <div className="flex min-w-0 flex-1 flex-col p-6 sm:p-7">
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
          <time dateTime={item.postedAt}>{formatPosted(item.postedAt)}</time>
          {item.pinned && (
            <span className="inline-flex items-center gap-1 font-semibold text-gold-700 dark:text-gold-300">
              <Pin className="size-3.5" /> Important
            </span>
          )}
        </p>
        <h3 className="mt-2 font-display text-2xl font-semibold text-balance break-words">{item.title}</h3>
        <p className="mt-3 line-clamp-3 leading-relaxed break-words text-muted">{item.body}</p>
        <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-sm font-semibold text-gold-700 dark:text-gold-300">
          Read more <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
        </span>
      </div>
    </Link>
  );
}
