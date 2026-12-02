import Link from "next/link";
import { CalendarClock, MapPin, Pencil, Plus, Users } from "lucide-react";
import { buttonClasses } from "@/components/ui/button";
import { openJobs } from "@/lib/content";
import { getPosition } from "@/lib/data";
import { getContent } from "@/lib/server/content";
import { FlashToast } from "../flash-toast";
import { AdminHeader, EmptyState } from "../ui";

export const metadata = { title: "Job vacancies" };

export default async function JobsAdmin({ searchParams }: { searchParams: Promise<{ created?: string; deleted?: string }> }) {
  const [{ jobs }, sp] = await Promise.all([getContent(), searchParams]);
  const live = new Set(openJobs(jobs).map((j) => j.id));
  const flash = sp.created ? `${sp.created} posted. It is on the Careers page now.` : sp.deleted ? "Vacancy deleted." : undefined;

  return (
    <>
      <FlashToast message={flash} />
      <AdminHeader
        title="Job vacancies"
        description="Vacancies you post appear at the top of the Careers page. Applications arrive under Job applications."
        actions={
          <Link href="/admin/jobs/new" className={buttonClasses({ variant: "gold" })}>
            <Plus className="size-4" /> Post a vacancy
          </Link>
        }
      />
      {jobs.length === 0 ? (
        <EmptyState>No vacancies yet. Post one and it appears on the Careers page straight away.</EmptyState>
      ) : (
        <ul className="grid gap-4">
          {jobs.map((j) => {
            const role = getPosition(j.positionSlug);
            const isLive = live.has(j.id);
            return (
              <li key={j.id}>
                <Link href={`/admin/jobs/${j.id}`} className="group flex flex-wrap items-center gap-4 rounded-3xl border border-line bg-card p-5 hover:border-gold-400">
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold">{j.title || role?.title}</span>
                      <span
                        className={
                          isLive
                            ? "rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] font-bold text-emerald-800 dark:text-emerald-300"
                            : "rounded-full bg-subtle px-2 py-0.5 text-[11px] font-bold text-muted"
                        }
                      >
                        {isLive ? "Live" : j.open ? "Deadline passed" : "Draft / closed"}
                      </span>
                    </span>
                    <span className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
                      <span className="flex items-center gap-1">
                        <Users className="size-3.5" /> {j.openings} opening{j.openings === 1 ? "" : "s"} · {j.employmentType}
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin className="size-3.5" /> {j.location}
                      </span>
                      <span className="flex items-center gap-1">
                        <CalendarClock className="size-3.5" /> {j.deadline ? `Apply by ${j.deadline}` : "Open until filled"}
                      </span>
                    </span>
                  </span>
                  <Pencil className="size-4 text-muted group-hover:text-gold-600" />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
