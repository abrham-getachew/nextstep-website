import { Mail, Phone } from "lucide-react";
import { listSubmissions } from "@/lib/server/store";
import { SERVICE_OPTIONS } from "@/lib/validations";
import { applyFilter, parseFilter, StatusTabs } from "../status-tabs";
import { AdminHeader, EmptyState, formatDate, StatusBadge, SubmissionControls } from "../ui";

export const metadata = { title: "Consultation requests" };

const serviceLabel = (v: unknown) => SERVICE_OPTIONS.find((o) => o.value === v)?.label ?? String(v ?? "");

export default async function RequestsPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const filter = parseFilter((await searchParams).status);
  const all = await listSubmissions("request");
  const items = applyFilter(all, filter);

  return (
    <>
      <AdminHeader title="Consultation requests" description="Everything sent through the website's request forms." />
      <StatusTabs base="/admin/requests" items={all} active={filter} />
      {items.length === 0 ? (
        <EmptyState>Nothing here.</EmptyState>
      ) : (
        <ul className="grid gap-3">
          {items.map((r) => {
            const d = r.data as Record<string, string | undefined>;
            return (
              <li key={r.id} id={r.id} className="scroll-mt-24">
                <details className="group rounded-3xl border border-line bg-card open:border-gold-400/60" open={filter === "new"}>
                  <summary className="flex cursor-pointer list-none flex-wrap items-center gap-x-4 gap-y-1 p-5 [&::-webkit-details-marker]:hidden">
                    <StatusBadge status={r.status} />
                    <span className="font-semibold">{d.fullName}</span>
                    <span className="text-sm text-muted">{d.organization}</span>
                    {d.consultant && <span className="rounded-full bg-subtle px-2.5 py-0.5 text-xs">For {d.consultant}</span>}
                    <span className="ml-auto text-xs text-muted tabular-nums">{formatDate(r.createdAt)}</span>
                  </summary>
                  <div className="grid gap-5 border-t border-line p-5 lg:grid-cols-[1fr_18rem]">
                    <div>
                      <p className="text-sm font-semibold">
                        {serviceLabel(d.service)}
                        {d.subject && <span className="font-normal text-muted"> · {d.subject}</span>}
                      </p>
                      <p className="mt-3 text-sm leading-relaxed whitespace-pre-wrap">{d.message}</p>
                    </div>
                    <dl className="grid content-start gap-2 text-sm">
                      <div className="flex items-center gap-2">
                        <Mail className="size-4 text-gold-600" />
                        <a href={`mailto:${d.email}`} className="break-all hover:underline">
                          {d.email}
                        </a>
                      </div>
                      <div className="flex items-center gap-2">
                        <Phone className="size-4 text-gold-600" />
                        <a href={`tel:${d.phone}`} className="tabular-nums hover:underline">
                          {d.phone}
                        </a>
                      </div>
                      <div className="text-muted">Organisation type: {d.orgType}</div>
                      <div className="text-muted">Prefers: {d.contactMethod === "phone" ? "a phone call" : "email"}</div>
                      {d.preferredDate && <div className="text-muted">Preferred date: {String(d.preferredDate).slice(0, 10)}</div>}
                      {d.reference && <div className="text-muted">Reference: {d.reference}</div>}
                    </dl>
                    <div className="lg:col-span-2">
                      <SubmissionControls id={r.id} status={r.status} deleteLabel={`the request from ${d.fullName}`} />
                    </div>
                  </div>
                </details>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
