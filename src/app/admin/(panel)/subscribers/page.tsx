import { Download } from "lucide-react";
import { listSubmissions } from "@/lib/server/store";
import { AdminHeader, EmptyState, formatDate } from "../ui";
import { ConfirmDelete } from "../confirm-delete";

export const metadata = { title: "Subscribers" };

export default async function SubscribersPage() {
  const items = await listSubmissions("subscriber");
  return (
    <>
      <AdminHeader
        title="Newsletter subscribers"
        description={`${items.length} ${items.length === 1 ? "person has" : "people have"} subscribed from the website footer.`}
        actions={
          items.length > 0 && (
            <a
              href="/api/admin/subscribers"
              className="inline-flex items-center gap-2 rounded-full border border-line bg-card px-4 py-2 text-sm font-semibold hover:border-gold-400"
            >
              <Download className="size-4" /> Download CSV
            </a>
          )
        }
      />
      {items.length === 0 ? (
        <EmptyState>No subscribers yet.</EmptyState>
      ) : (
        <ul className="divide-y divide-line overflow-hidden rounded-3xl border border-line bg-card">
          {items.map((s) => (
            <li key={s.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-5 py-3">
              <a href={`mailto:${String(s.data.email)}`} className="font-medium break-all hover:underline">
                {String(s.data.email)}
              </a>
              <span className="ml-auto text-xs text-muted tabular-nums">{formatDate(s.createdAt)}</span>
              <ConfirmDelete id={s.id} label={String(s.data.email)} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
