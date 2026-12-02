import { getMedia } from "@/lib/server/store";

/** Public images uploaded from the dashboard (consultant photos). CVs are never served here. */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const media = await getMedia((await params).id);
  if (!media || !media.isPublic || !media.contentType.startsWith("image/")) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(media.bytes), {
    headers: {
      "Content-Type": media.contentType,
      // A new upload gets a new id, so each URL never changes.
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
