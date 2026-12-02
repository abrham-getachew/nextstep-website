import Link from "next/link";
import { CircleCheck, Pencil, Plus, Star } from "lucide-react";
import { buttonClasses } from "@/components/ui/button";
import { MD_SLUG } from "@/lib/content";
import { getPosition, subjects } from "@/lib/data";
import { getContent } from "@/lib/server/content";
import { AdminHeader, EmptyState } from "../ui";

export const metadata = { title: "Consultants" };

export default async function ConsultantsAdmin({ searchParams }: { searchParams: Promise<{ deleted?: string }> }) {
  const { profiles } = await getContent();
  const deleted = (await searchParams).deleted;
  const covered = new Set(profiles.map((p) => p.positionSlug));

  return (
    <>
      <AdminHeader
        title="Consultants"
        description={`${profiles.length} named consultant${profiles.length === 1 ? "" : "s"}. Subjects without one show as "available on request".`}
        actions={
          <Link href="/admin/consultants/new" className={buttonClasses({ variant: "gold" })}>
            <Plus className="size-4" /> Add consultant
          </Link>
        }
      />
      {deleted && (
        <p role="status" className="mb-6 flex items-center gap-2 rounded-xl bg-emerald-500/10 p-3 text-sm font-medium text-emerald-800 dark:text-emerald-300">
          <CircleCheck className="size-4" /> Consultant deleted. The website is updated.
        </p>
      )}

      {profiles.length === 0 ? (
        <EmptyState>No consultants yet.</EmptyState>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {profiles.map((p) => (
            <li key={p.slug}>
              <Link
                href={`/admin/consultants/${p.slug}`}
                className="group flex h-full items-center gap-4 rounded-3xl border border-line bg-card p-4 transition-colors hover:border-gold-400"
              >
                {p.photo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.photo} alt="" className="size-16 shrink-0 rounded-2xl object-cover object-top" />
                ) : (
                  <span className="grid size-16 shrink-0 place-items-center rounded-2xl bg-navy-900 font-display text-xl font-semibold text-gold-300">
                    {p.name
                      .split(" ")
                      .map((w) => w[0])
                      .slice(0, 2)
                      .join("")}
                  </span>
                )}
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{p.name}</span>
                  <span className="block truncate text-sm text-muted">{getPosition(p.positionSlug)?.title}</span>
                  <span className="mt-1 flex flex-wrap gap-1.5">
                    {p.alsoHolds?.includes(MD_SLUG) && <span className="rounded-full bg-gold-400 px-2 py-0.5 text-[11px] font-bold text-navy-950">Manager</span>}
                    {p.stats && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-subtle px-2 py-0.5 text-[11px] font-semibold">
                        <Star className="size-3 fill-gold-400 text-gold-400" /> {p.stats.rating}
                      </span>
                    )}
                  </span>
                </span>
                <Pencil className="size-4 text-muted group-hover:text-gold-600" />
              </Link>
            </li>
          ))}
        </ul>
      )}

      <section className="mt-10">
        <h2 className="font-display text-xl font-semibold">Subjects without a named consultant</h2>
        <p className="mt-1 text-sm text-muted">{subjects.length - covered.size} of {subjects.length} subjects. Add a consultant to give a subject a name and photo.</p>
        <ul className="mt-4 flex flex-wrap gap-2">
          {subjects
            .filter((s) => !covered.has(s.slug))
            .map((s) => (
              <li key={s.slug}>
                <Link
                  href={`/admin/consultants/new?subject=${s.slug}`}
                  className="inline-flex items-center gap-1 rounded-full border border-line bg-card px-3 py-1.5 text-sm hover:border-gold-400"
                >
                  <Plus className="size-3.5" /> {s.name}
                </Link>
              </li>
            ))}
        </ul>
      </section>
    </>
  );
}
