import Link from "next/link";
import { Eye, EyeOff, Star, Trash2 } from "lucide-react";
import { getPosition } from "@/lib/data";
import { ratingSummary } from "@/lib/reviews";
import { getContent } from "@/lib/server/content";
import { getClients, getReviews } from "@/lib/server/reviews";
import { deleteClientAction, deleteReviewAction, setReviewHiddenAction } from "../../actions";
import { ConfirmAction } from "../confirm-action";
import { AdminHeader, dangerButton, EmptyState, formatDate, smallButton } from "../ui";
import { ClientForm } from "./client-form";

export const metadata = { title: "Clients & reviews" };

function Stars({ value }: { value: number }) {
  return (
    <span className="flex items-center gap-0.5" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} className={`size-3.5 ${n <= value ? "fill-gold-400 text-gold-400" : "text-line"}`} aria-hidden />
      ))}
    </span>
  );
}

export default async function ReviewsAdmin() {
  const [{ profiles }, clients, reviews] = await Promise.all([getContent(), getClients(), getReviews()]);
  const nameOf = new Map(profiles.map((p) => [p.slug, p.name]));
  const reviewByCode = new Map(reviews.map((r) => [r.code, r]));
  const clientByCode = new Map(clients.map((c) => [c.code, c]));
  const sorted = [...reviews].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return (
    <>
      <AdminHeader
        title="Clients & reviews"
        description="Only registered clients can rate a consultant. Ratings on the website are the average of the visible reviews."
      />

      <ClientForm consultants={profiles.map((p) => ({ slug: p.slug, name: p.name, role: p.subject ?? getPosition(p.positionSlug)?.title ?? "" }))} />

      <section className="mt-10">
        <h2 className="mb-4 font-display text-xl font-semibold">Ratings by consultant</h2>
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {profiles.map((p) => {
            const r = ratingSummary(reviews, p.slug);
            const issued = clients.filter((c) => c.consultantSlug === p.slug).length;
            return (
              <li key={p.slug} className="rounded-2xl border border-line bg-card p-4">
                <Link href={`/consultants/${p.slug}#reviews`} target="_blank" className="font-semibold hover:underline">
                  {p.name}
                </Link>
                <div className="mt-1 flex items-center gap-2 text-sm text-muted">
                  {r.count ? (
                    <>
                      <Stars value={Math.round(r.average)} /> {r.average.toFixed(1)} from {r.count} review{r.count === 1 ? "" : "s"}
                    </>
                  ) : (
                    "No reviews yet"
                  )}
                </div>
                <p className="mt-1 text-xs text-muted">
                  {issued} client code{issued === 1 ? "" : "s"} given
                </p>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="mt-10">
        <h2 className="mb-4 font-display text-xl font-semibold">Reviews ({reviews.length})</h2>
        {sorted.length === 0 ? (
          <EmptyState>No reviews yet. They appear here as soon as a client sends one.</EmptyState>
        ) : (
          <ul className="grid gap-3">
            {sorted.map((r) => (
              <li key={r.id} className={`rounded-3xl border border-line bg-card p-5 ${r.hidden ? "opacity-60" : ""}`}>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <Stars value={r.rating} />
                  <span className="font-semibold">{clientByCode.get(r.code)?.name ?? r.name}</span>
                  <span className="text-sm text-muted">for {nameOf.get(r.consultantSlug) ?? "a removed consultant"}</span>
                  {r.hidden && <span className="rounded-full bg-subtle px-2 py-0.5 text-[11px] font-bold">Hidden</span>}
                  <span className="ml-auto text-xs text-muted tabular-nums">{formatDate(r.updatedAt ?? r.createdAt)}</span>
                </div>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed">{r.comment}</p>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs text-muted">{r.code}</span>
                  <ConfirmAction action={setReviewHiddenAction} fields={{ id: r.id, hidden: r.hidden ? "0" : "1" }} className={smallButton}>
                    {r.hidden ? <Eye className="size-3.5" /> : <EyeOff className="size-3.5" />} {r.hidden ? "Show on website" : "Hide from website"}
                  </ConfirmAction>
                  <ConfirmAction action={deleteReviewAction} fields={{ id: r.id }} confirm="Delete this review? This cannot be undone." className={dangerButton}>
                    <Trash2 className="size-3.5" /> Delete
                  </ConfirmAction>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-10">
        <h2 className="mb-4 font-display text-xl font-semibold">Client codes ({clients.length})</h2>
        {clients.length === 0 ? (
          <EmptyState>No client codes yet. Create one above after a consultation.</EmptyState>
        ) : (
          <div className="overflow-x-auto rounded-3xl border border-line bg-card">
            <table className="w-full min-w-[40rem] text-left text-sm">
              <thead className="border-b border-line text-xs text-muted">
                <tr>
                  <th className="px-5 py-3 font-semibold">Code</th>
                  <th className="px-5 py-3 font-semibold">Client</th>
                  <th className="px-5 py-3 font-semibold">Consultant</th>
                  <th className="px-5 py-3 font-semibold">Created</th>
                  <th className="px-5 py-3 font-semibold">Review</th>
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {clients.map((c) => {
                  const review = reviewByCode.get(c.code);
                  return (
                    <tr key={c.code}>
                      <td className="px-5 py-3 font-mono font-semibold tracking-wider">{c.code}</td>
                      <td className="px-5 py-3">{c.name}</td>
                      <td className="px-5 py-3">{nameOf.get(c.consultantSlug) ?? "Removed"}</td>
                      <td className="px-5 py-3 text-muted tabular-nums">{formatDate(c.createdAt)}</td>
                      <td className="px-5 py-3">{review ? <Stars value={review.rating} /> : <span className="text-muted">Not yet</span>}</td>
                      <td className="px-5 py-3 text-right">
                        <ConfirmAction
                          action={deleteClientAction}
                          fields={{ code: c.code }}
                          confirm={`Delete the code ${c.code}? ${review ? "Their review stays on the website; delete it separately if needed. " : ""}This cannot be undone.`}
                          className={dangerButton}
                        >
                          <Trash2 className="size-3.5" /> Delete
                        </ConfirmAction>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
