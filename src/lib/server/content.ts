import "server-only";
import { cache } from "react";
import { applyClientUpdates, defaultContent, type SiteContent } from "@/lib/content";
import { kvGet } from "./store";

export const CONTENT_KEY = "content";

/** Live site content: the saved admin edits over the defaults. Falls back to defaults if storage is unreachable. */
export const getContent = cache(async (): Promise<SiteContent> => {
  try {
    const saved = await kvGet<Partial<SiteContent>>(CONTENT_KEY);
    if (!saved) return defaultContent;
    return applyClientUpdates({
      contact: { ...defaultContent.contact, ...saved.contact },
      manager: { ...defaultContent.manager, ...saved.manager },
      socials: saved.socials ?? defaultContent.socials,
      profiles: saved.profiles ?? defaultContent.profiles,
      jobs: saved.jobs ?? defaultContent.jobs,
      announcements: saved.announcements ?? defaultContent.announcements,
      revision: saved.revision,
      seeded: saved.seeded,
    });
  } catch (e) {
    console.error("[content] falling back to defaults:", e);
    return defaultContent;
  }
});
