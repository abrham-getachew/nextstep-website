import type { ReactNode } from "react";
import type { SubmissionStatus } from "@/lib/server/store";
import { cn } from "@/lib/utils";
import { setStatusAction } from "../actions";
import { ConfirmDelete } from "./confirm-delete";

export function AdminHeader({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        <h1 className="font-display text-3xl font-semibold">{title}</h1>
        {description && <p className="mt-1 text-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

const statusLabel: Record<SubmissionStatus, string> = { new: "New", "in-progress": "In progress", done: "Done" };
const statusStyle: Record<SubmissionStatus, string> = {
  new: "bg-gold-400 text-navy-950",
  "in-progress": "bg-navy-100 text-navy-900 dark:bg-navy-800 dark:text-navy-100",
  done: "bg-emerald-500/15 text-emerald-800 dark:text-emerald-300",
};

export function StatusBadge({ status }: { status: SubmissionStatus }) {
  return <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-bold", statusStyle[status])}>{statusLabel[status]}</span>;
}

/** Buttons to move a submission between New, In progress and Done, plus delete. */
export function SubmissionControls({ id, status, deleteLabel }: { id: string; status: SubmissionStatus; deleteLabel: string }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {(Object.keys(statusLabel) as SubmissionStatus[])
        .filter((s) => s !== status)
        .map((s) => (
          <form key={s} action={setStatusAction}>
            <input type="hidden" name="id" value={id} />
            <input type="hidden" name="status" value={s} />
            <button type="submit" className="rounded-full border border-line bg-card px-3 py-1.5 text-xs font-semibold hover:border-gold-400 active:scale-[0.97]">
              Mark {statusLabel[s].toLowerCase()}
            </button>
          </form>
        ))}
      <ConfirmDelete id={id} label={deleteLabel} />
    </div>
  );
}

export function formatDate(iso: string) {
  return new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Addis_Ababa" }).format(new Date(iso));
}

export function EmptyState({ children }: { children: ReactNode }) {
  return <div className="rounded-3xl border border-dashed border-line bg-card p-12 text-center text-muted">{children}</div>;
}

export const smallButton = "inline-flex items-center gap-1.5 rounded-full border border-line bg-card px-3 py-1.5 text-xs font-semibold hover:border-gold-400 active:scale-[0.97]";
export const dangerButton = "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-500/10 dark:text-red-300";
