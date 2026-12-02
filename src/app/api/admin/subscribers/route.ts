import { getSession } from "@/lib/server/auth";
import { listSubmissions } from "@/lib/server/store";

/** Newsletter subscribers as CSV: admin only. */
export async function GET() {
  if (!(await getSession())) return new Response("Unauthorized", { status: 401 });
  const rows = await listSubmissions("subscriber");
  // Prefix cells that start with = + - @ so spreadsheets don't run them as formulas.
  const cell = (v: unknown) => {
    const s = String(v ?? "");
    const safe = /^[=+\-@]/.test(s) ? `'${s}` : s;
    return `"${safe.replace(/"/g, '""')}"`;
  };
  const csv = ["email,subscribed_at", ...rows.map((r) => `${cell(r.data.email)},${cell(r.createdAt)}`)].join("\r\n");
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="nextstep-subscribers.csv"`,
      "Cache-Control": "private, no-store",
    },
  });
}
