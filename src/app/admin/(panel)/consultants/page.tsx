import Link from "next/link";
import { Pencil, Plus, Star } from "lucide-react";
import { buttonClasses } from "@/components/ui/button";
import { isManagementRole, managementRoles, managementTeam, rolesOf, type Profile } from "@/lib/content";
import { getPosition, subjects } from "@/lib/data";
import { ratingSummary, type Review } from "@/lib/reviews";
import { getContent } from "@/lib/server/content";
import { getReviews } from "@/lib/server/reviews";
import { FlashToast } from "../flash-toast";
import { AdminHeader, EmptyState } from "../ui";

export const metadata = { title: "Consultants & management" };

const initials = (name: string) =>
  name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("");

function PersonRow({ p, reviews }: { p: Profile; reviews: Review[] }) {
  const rating = ratingSummary(reviews, p.slug);
  const extra = (p.alsoHolds ?? []).map((s) => getPosition(s)?.title).filter(Boolean);
  return (
    <li>
      <Link href={`/admin/consultants/${p.slug}`} className="group flex h-full items-center gap-4 rounded-3xl border border-line bg-card p-4 transition-colors hover:border-gold-400">
        {p.photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={p.photo} alt="" className="size-16 shrink-0 rounded-2xl object-cover object-top" />
        ) : (
          <span className="grid size-16 shrink-0 place-items-center rounded-2xl bg-navy-900 font-display text-xl font-semibold text-gold-300">{initials(p.name)}</span>
        )}
        <span className="min-w-0 flex-1">
          <span className="block truncate font-semibold">{p.name}</span>
          <span className="block truncate text-sm text-muted">{getPosition(p.positionSlug)?.title}</span>
          <span className="mt-1 flex flex-wrap gap-1.5">
            {extra.map((t) => (
              <span key={t} className="rounded-full bg-gold-400 px-2 py-0.5 text-[11px] font-bold text-navy-950">
                {t}
              </span>
            ))}
            {rating.count > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-subtle px-2 py-0.5 text-[11px] font-semibold">
                <Star className="size-3 fill-gold-400 text-gold-400" /> {rating.average.toFixed(1)} ({rating.count})
              </span>
            )}
          </span>
        </span>
        <Pencil className="size-4 text-muted group-hover:text-gold-600" />
      </Link>
    </li>
  );
}

export default async function ConsultantsAdmin({ searchParams }: { searchParams: Promise<{ created?: string; deleted?: string }> }) {
  const [{ profiles }, reviews, sp] = await Promise.all([getContent(), getReviews(), searchParams]);
  const flash = sp.created ? `${sp.created} added. The website is updated.` : sp.deleted ? `${sp.deleted} deleted. The website is updated.` : undefined;

  const management = managementTeam(profiles);
  const consultants = profiles.filter((p) => !isManagementRole(p.positionSlug));
  const heldRoles = new Set(profiles.flatMap(rolesOf));
  const openSubjects = subjects.filter((s) => !heldRoles.has(s.slug));
  const openManagement = managementRoles.filter((r) => !heldRoles.has(r.slug));

  return (
    <>
      <FlashToast message={flash} />
      <AdminHeader
        title="Consultants & management"
        description="One person per subject and per management role. Subjects without a consultant show as “available on request”."
        actions={
          <>
            <Link href="/admin/consultants/new?role=management" className={buttonClasses({ variant: "outline" })}>
              <Plus className="size-4" /> Add management staff
            </Link>
            <Link href="/admin/consultants/new" className={buttonClasses({ variant: "gold" })}>
              <Plus className="size-4" /> Add consultant
            </Link>
          </>
        }
      />

      <section>
        <h2 className="mb-4 font-display text-xl font-semibold">Management</h2>
        {management.length === 0 ? (
          <EmptyState>No management staff yet.</EmptyState>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {management.map(({ profile }) => (
              <PersonRow key={profile.slug} p={profile} reviews={reviews} />
            ))}
          </ul>
        )}
        {openManagement.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-2">
            {openManagement.map((r) => (
              <li key={r.slug}>
                <Link href={`/admin/consultants/new?role=${r.slug}`} className="inline-flex items-center gap-1 rounded-full border border-line bg-card px-3 py-1.5 text-sm hover:border-gold-400">
                  <Plus className="size-3.5" /> {r.title}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-10">
        <h2 className="mb-4 font-display text-xl font-semibold">Subject consultants</h2>
        {consultants.length === 0 ? (
          <EmptyState>No subject consultants yet.</EmptyState>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {consultants.map((p) => (
              <PersonRow key={p.slug} p={p} reviews={reviews} />
            ))}
          </ul>
        )}
        <h3 className="mt-8 font-semibold">Subjects without a consultant</h3>
        <p className="mt-1 text-sm text-muted">
          {openSubjects.length} of {subjects.length} subjects. Click one to add its consultant.
        </p>
        <ul className="mt-4 flex flex-wrap gap-2">
          {openSubjects.map((s) => (
            <li key={s.slug}>
              <Link href={`/admin/consultants/new?role=${s.slug}`} className="inline-flex items-center gap-1 rounded-full border border-line bg-card px-3 py-1.5 text-sm hover:border-gold-400">
                <Plus className="size-3.5" /> {s.name}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
