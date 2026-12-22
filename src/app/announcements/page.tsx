import type { Metadata } from "next";
import { AnnouncementCard } from "@/components/announcement-card";
import { Reveal } from "@/components/ui/reveal";
import { PageHero } from "@/components/ui/section";
import { liveAnnouncements } from "@/lib/content";
import { getContent } from "@/lib/server/content";

export const metadata: Metadata = {
  title: "Announcements",
  description: "News, events and notices from Nextstep Education Consultancy.",
  alternates: { canonical: "/announcements" },
};

export default async function AnnouncementsPage() {
  const items = liveAnnouncements((await getContent()).announcements);
  return (
    <>
      <PageHero
        eyebrow="Announcements"
        title={
          <>
            News from <span className="text-gold-600">Nextstep.</span>
          </>
        }
        description="Training dates, events and notices from our office."
      />
      <section className="py-16 sm:py-20">
        <div className="container-page">
          <h2 className="sr-only">All announcements</h2>
          {items.length === 0 ? (
            <p className="max-w-2xl rounded-3xl border border-dashed border-line p-6 text-muted">There are no announcements right now. Please check back soon.</p>
          ) : (
            <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {items.map((a, i) => (
                <li key={a.id}>
                  <Reveal delay={Math.min(i, 5) * 0.04} className="h-full">
                    <AnnouncementCard item={a} />
                  </Reveal>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </>
  );
}
