import { getSession } from "@/lib/server/auth";
import { getMedia } from "@/lib/server/store";

/** CV downloads: admin only. */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await getSession())) return new Response("Unauthorized", { status: 401 });
  const media = await getMedia((await params).id);
  if (!media) return new Response("Not found", { status: 404 });
  const safeName = media.filename.replace(/[^\w.\- ]+/g, "_") || "file";
  return new Response(new Uint8Array(media.bytes), {
    headers: {
      "Content-Type": media.contentType,
      "Content-Disposition": `attachment; filename="${safeName}"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
