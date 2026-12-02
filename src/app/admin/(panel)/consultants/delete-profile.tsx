"use client";

import { Trash2 } from "lucide-react";
import { deleteProfileAction } from "../../actions";

export function DeleteProfile({ slug, name }: { slug: string; name: string }) {
  return (
    <form
      action={deleteProfileAction}
      onSubmit={(e) => {
        if (!window.confirm(`Delete ${name}'s profile? It will be removed from the website. This cannot be undone.`)) e.preventDefault();
      }}
    >
      <input type="hidden" name="slug" value={slug} />
      <button
        type="submit"
        className="inline-flex items-center gap-2 rounded-full border border-red-500/40 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-500/10 dark:text-red-300"
      >
        <Trash2 className="size-4" /> Delete
      </button>
    </form>
  );
}
