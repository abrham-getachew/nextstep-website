import { Download, Mail, Phone } from "lucide-react";
import { listSubmissions } from "@/lib/server/store";
import { applyFilter, parseFilter, StatusTabs } from "../status-tabs";
import { AdminHeader, EmptyState, formatDate, StatusBadge, SubmissionControls } from "../ui";

export const metadata = { title: "Job applications" };

const kb = (n: unknown) => `${Math.max(1, Math.round(Number(n) / 1024))} KB`;

export default async function ApplicationsPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const filter = parseFilter((await searchParams).status);
  const all = await listSubmissions("application");
  const items = applyFilter(all, filter);

  return (
    <>
      <AdminHeader title="Job applications" description="Applications sent from the Careers pages, with CVs." />
      <StatusTabs base="/admin/applications" items={all} active={filter} />
      {items.length === 0 ? (
        <EmptyState>Nothing here.</EmptyState>
      ) : (
        <ul className="grid gap-3">
          {items.map((a) => {
            const d = a.data as Record<string, string | number | undefined>;
            const name = `${d.firstName ?? ""} ${d.lastName ?? ""}`.trim();
            return (
              <li key={a.id} id={a.id} className="scroll-mt-24">
                <details className="group rounded-3xl border border-line bg-card open:border-gold-400/60">
                  <summary className="flex cursor-pointer list-none flex-wrap items-center gap-x-4 gap-y-1 p-5 [&::-webkit-details-marker]:hidden">
                    <StatusBadge status={a.status} />
                    <span className="font-semibold">{name}</span>
                    <span className="text-sm text-muted">{d.position}</span>
                    <span className="ml-auto text-xs text-muted tabular-nums">{formatDate(a.createdAt)}</span>
                  </summary>
                  <div className="grid gap-5 border-t border-line p-5 lg:grid-cols-[1fr_18rem]">
                    <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
                      {[
                        ["Highest degree", d.highestDegree],
                        ["Field of study", d.fieldOfStudy],
                        ["Institution", d.institution],
                        ["Graduated", d.graduationYear],
                        ["Experience", d.yearsExperience !== undefined ? `${d.yearsExperience} years` : undefined],
                        ["Current employer", d.currentEmployer],
                        ["City", d.city],
                        ["Available from", d.availableFrom ? String(d.availableFrom).slice(0, 10) : undefined],
                        ["Expected salary", d.expectedSalary],
                        ["Reference", d.reference],
                      ]
                        .filter(([, v]) => v !== undefined && v !== "")
                        .map(([k, v]) => (
                          <div key={String(k)}>
                            <dt className="text-xs text-muted">{k}</dt>
                            <dd className="font-medium">{String(v)}</dd>
                          </div>
                        ))}
                      {d.coverLetter && (
                        <div className="sm:col-span-2">
                          <dt className="text-xs text-muted">Cover letter</dt>
                          <dd className="mt-1 leading-relaxed whitespace-pre-wrap">{d.coverLetter}</dd>
                        </div>
                      )}
                    </dl>
                    <div className="grid content-start gap-2 text-sm">
                      <a href={`mailto:${d.email}`} className="flex items-center gap-2 break-all hover:underline">
                        <Mail className="size-4 text-gold-600" /> {d.email}
                      </a>
                      <a href={`tel:${d.phone}`} className="flex items-center gap-2 tabular-nums hover:underline">
                        <Phone className="size-4 text-gold-600" /> {d.phone}
                      </a>
                      {d.linkedin && (
                        <a href={String(d.linkedin)} target="_blank" rel="noopener noreferrer" className="break-all text-gold-700 hover:underline dark:text-gold-300">
                          LinkedIn profile
                        </a>
                      )}
                      {a.fileId && (
                        <a
                          href={`/api/admin/file/${a.fileId}`}
                          className="mt-2 inline-flex w-fit items-center gap-2 rounded-full bg-navy-900 px-4 py-2 font-semibold text-white hover:bg-navy-800 dark:bg-gold-400 dark:text-navy-950"
                        >
                          <Download className="size-4" /> Download CV <span className="font-normal opacity-70">({kb(d.cvSize)})</span>
                        </a>
                      )}
                    </div>
                    <div className="lg:col-span-2">
                      <SubmissionControls id={a.id} status={a.status} deleteLabel={`the application from ${name} and their CV`} />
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
