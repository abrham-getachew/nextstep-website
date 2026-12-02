"use client";

import { Trash2 } from "lucide-react";
import { deleteSubmissionAction } from "../actions";

/** Deleting is permanent, so ask first. */
export function ConfirmDelete({ id, label }: { id: string; label: string }) {
  return (
    <form
      action={deleteSubmissionAction}
      onSubmit={(e) => {
        if (!window.confirm(`Delete ${label}? This cannot be undone.`)) e.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button
        type="submit"
        className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-500/10 dark:text-red-300"
      >
        <Trash2 className="size-3.5" /> Delete
      </button>
    </form>
  );
}
