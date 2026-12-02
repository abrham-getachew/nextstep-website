import { requireAdmin } from "@/lib/server/auth";
import { countSubmissions, storageStatus } from "@/lib/server/store";
import { AdminNav } from "./admin-nav";

// Always fresh: this is live data behind a login.
export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const session = await requireAdmin();
  const counts = await countSubmissions().catch(() => null);
  const storage = storageStatus();

  return (
    <div className="min-h-dvh bg-subtle lg:grid lg:grid-cols-[16rem_1fr]">
      <AdminNav
        user={session.sub}
        badges={{ requests: counts?.request.new ?? 0, applications: counts?.application.new ?? 0 }}
      />
      <div className="min-w-0">
        {storage.mode === "none" && (
          <div role="alert" className="border-b border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-800 sm:px-8 dark:text-red-200">
            <strong>Storage is not connected.</strong> Changes and form submissions cannot be saved until a Postgres database is added (DATABASE_URL).
          </div>
        )}
        {storage.mode === "file" && (
          <div className="border-b border-gold-400/40 bg-gold-400/10 px-4 py-2 text-xs text-gold-800 sm:px-8 dark:text-gold-200">
            Local mode: data is saved in the .data folder on this computer.
          </div>
        )}
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-8 sm:py-10">{children}</div>
      </div>
    </div>
  );
}
