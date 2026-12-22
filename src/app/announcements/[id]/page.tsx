import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { ButtonLink, buttonClasses } from "@/components/ui/button";
import { formatPosted, liveAnnouncements } from "@/lib/content";
import { getContent } from "@/lib/server/content";

type Props = { params: Promise<{ id: string }> };

async function find(params: Props["params"]) {
  const { id } = await params;
  return liveAnnouncements((await getContent()).announcements).find((a) => a.id === id);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const item = await find(params);
  if (!item) return { title: "Announcement not found" };
  const text = item.body.replace(/\s+/g, " ");
  const description = text.length > 160 ? `${text.slice(0, 157)}…` : text;
  // The preview shown when the link is shared on Telegram, Facebook or WhatsApp.
  return {
    title: item.title,
    description,
    alternates: { canonical: `/announcements/${item.id}` },
    openGraph: { type: "article", title: item.title, description, publishedTime: item.postedAt, images: [item.photo ?? "/logo-original.jpg"] },
  };
}

export default async function AnnouncementPage({ params }: Props) {
  const item = await find(params);
  if (!item) notFound();
  const label = item.linkLabel || "Learn more";

  return (
    <article className="pt-28 pb-20 sm:pt-36 sm:pb-28">
      <div className="container-page">
        <div className="mx-auto max-w-3xl">
          <Link href="/announcements" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-fg">
            <ArrowLeft className="size-4" /> Announcements
          </Link>
          <p className="mt-8 text-sm text-muted">
            <time dateTime={item.postedAt}>{formatPosted(item.postedAt)}</time>
          </p>
          <h1 className="mt-3 font-display text-4xl leading-tight font-semibold text-balance break-words sm:text-5xl">{item.title}</h1>
          {item.photo && (
            // Flyers come in any shape, so show the whole image.
            // eslint-disable-next-line @next/next/no-img-element
            <img src={item.photo} alt="" className="mt-8 max-h-[80vh] max-w-full rounded-3xl border border-line" />
          )}
          <p className="mt-8 text-lg leading-relaxed break-words whitespace-pre-line">{item.body}</p>
          {item.linkUrl && (
            <div className="mt-10">
              {item.linkUrl.startsWith("/") ? (
                <ButtonLink href={item.linkUrl} variant="gold" size="lg">
                  {label} <ArrowRight className="size-4" />
                </ButtonLink>
              ) : (
                <a href={item.linkUrl} target="_blank" rel="noopener noreferrer" className={buttonClasses({ variant: "gold", size: "lg" })}>
                  {label} <ArrowRight className="size-4" />
                </a>
              )}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
