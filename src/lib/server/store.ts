import "server-only";
import { randomUUID } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import { neon } from "@neondatabase/serverless";

/**
 * Storage for everything the admin dashboard manages.
 *
 * - Production: Postgres (Neon) when DATABASE_URL / POSTGRES_URL is set.
 * - Local development: JSON files in ./.data (gitignored), so the site runs with no setup.
 *
 * On Vercel without a database nothing can be saved: `storageStatus()` reports it so the
 * dashboard can say so instead of silently losing data.
 */

export type SubmissionKind = "request" | "application" | "subscriber";
export type SubmissionStatus = "new" | "in-progress" | "done";

export type Submission = {
  id: string;
  kind: SubmissionKind;
  status: SubmissionStatus;
  data: Record<string, unknown>;
  /** Media id of an attached file (CV), if any. */
  fileId?: string | null;
  createdAt: string;
};

export type Media = { id: string; contentType: string; filename: string; isPublic: boolean; bytes: Buffer };

const dbUrl = process.env.DATABASE_URL || process.env.POSTGRES_URL || "";

export function storageStatus(): { mode: "postgres" | "file" | "none"; writable: boolean } {
  if (dbUrl) return { mode: "postgres", writable: true };
  // Vercel's filesystem is read-only and wiped between requests.
  if (process.env.VERCEL) return { mode: "none", writable: false };
  return { mode: "file", writable: true };
}

export class StorageNotConfigured extends Error {
  constructor() {
    super("Storage is not connected. Add a Postgres database (DATABASE_URL) in your hosting settings.");
  }
}

/* ------------------------------------------------------------------ */
/* Postgres                                                            */
/* ------------------------------------------------------------------ */

// Neon queries are HTTP requests. Next.js may keep fetch responses in its Data Cache, which served the
// empty build-time answer to public pages forever. Database reads must always be live.
const sql = dbUrl ? neon(dbUrl, { fetchOptions: { cache: "no-store" } }) : null;
let schemaReady: Promise<void> | null = null;

function ensureSchema() {
  if (!sql) return Promise.resolve();
  schemaReady ??= (async () => {
    await sql`CREATE TABLE IF NOT EXISTS kv (key text PRIMARY KEY, value jsonb NOT NULL, updated_at timestamptz NOT NULL DEFAULT now())`;
    await sql`CREATE TABLE IF NOT EXISTS submissions (
      id text PRIMARY KEY, kind text NOT NULL, status text NOT NULL DEFAULT 'new',
      data jsonb NOT NULL, file_id text, created_at timestamptz NOT NULL DEFAULT now())`;
    await sql`CREATE INDEX IF NOT EXISTS submissions_kind_created ON submissions (kind, created_at DESC)`;
    await sql`CREATE TABLE IF NOT EXISTS media (
      id text PRIMARY KEY, content_type text NOT NULL, filename text NOT NULL,
      is_public boolean NOT NULL DEFAULT false, data text NOT NULL, created_at timestamptz NOT NULL DEFAULT now())`;
  })().catch((e) => {
    schemaReady = null;
    throw e;
  });
  return schemaReady;
}

type SubRow = { id: string; kind: SubmissionKind; status: SubmissionStatus; data: Record<string, unknown>; file_id: string | null; created_at: string | Date };
const fromRow = (r: SubRow): Submission => ({
  id: r.id,
  kind: r.kind,
  status: r.status,
  data: r.data,
  fileId: r.file_id,
  createdAt: new Date(r.created_at).toISOString(),
});

/* ------------------------------------------------------------------ */
/* Local JSON files                                                    */
/* ------------------------------------------------------------------ */

const dataDir = path.join(process.cwd(), ".data");
type FileDb = { kv: Record<string, unknown>; submissions: Submission[]; media: Record<string, Omit<Media, "bytes"> & { data: string }> };

async function readFileDb(): Promise<FileDb> {
  try {
    return JSON.parse(await fs.readFile(path.join(dataDir, "db.json"), "utf8")) as FileDb;
  } catch {
    return { kv: {}, submissions: [], media: {} };
  }
}

// Serialise writes so two quick saves can't interleave.
let writeChain: Promise<unknown> = Promise.resolve();
function updateFileDb<T>(fn: (db: FileDb) => T): Promise<T> {
  const run = writeChain.then(async () => {
    const db = await readFileDb();
    const result = fn(db);
    await fs.mkdir(dataDir, { recursive: true });
    const tmp = path.join(dataDir, `db.${process.pid}.tmp`);
    await fs.writeFile(tmp, JSON.stringify(db));
    await fs.rename(tmp, path.join(dataDir, "db.json"));
    return result;
  });
  writeChain = run.catch(() => undefined);
  return run;
}

function assertWritable() {
  if (!storageStatus().writable) throw new StorageNotConfigured();
}

/* ------------------------------------------------------------------ */
/* Public API                                                          */
/* ------------------------------------------------------------------ */

/** For the dashboard: can we reach storage, and what is saved? Never includes connection details. */
export async function diagnose(): Promise<{
  mode: "postgres" | "file" | "none";
  ok: boolean;
  contentSavedAt: string | null;
  contentShape: string | null;
  error: string | null;
}> {
  const mode = storageStatus().mode;
  if (mode === "none") return { mode, ok: false, contentSavedAt: null, contentShape: null, error: "DATABASE_URL is not set for this deployment" };
  try {
    if (sql) {
      await ensureSchema();
      const rows = (await sql`SELECT value, updated_at, jsonb_typeof(value) AS t FROM kv WHERE key = 'content'`) as { value: unknown; updated_at: string; t: string }[];
      const r = rows[0];
      return {
        mode,
        ok: true,
        contentSavedAt: r ? new Date(r.updated_at).toISOString() : null,
        contentShape: r ? `${r.t} / ${typeof r.value}${r.value && typeof r.value === "object" ? `: ${Object.keys(r.value).join(", ")}` : ""}` : null,
        error: null,
      };
    }
    const v = (await readFileDb()).kv.content;
    return { mode, ok: true, contentSavedAt: v ? "saved" : null, contentShape: v ? Object.keys(v as object).join(", ") : null, error: null };
  } catch (e) {
    return { mode, ok: false, contentSavedAt: null, contentShape: null, error: e instanceof Error ? e.message.slice(0, 300) : String(e) };
  }
}

export async function kvGet<T>(key: string): Promise<T | null> {
  const mode = storageStatus().mode;
  if (mode === "none") return null;
  if (sql) {
    await ensureSchema();
    const rows = (await sql`SELECT value FROM kv WHERE key = ${key}`) as { value: T }[];
    return rows[0]?.value ?? null;
  }
  return ((await readFileDb()).kv[key] as T) ?? null;
}

export async function kvSet(key: string, value: unknown) {
  assertWritable();
  if (sql) {
    await ensureSchema();
    await sql`INSERT INTO kv (key, value, updated_at) VALUES (${key}, ${JSON.stringify(value)}::jsonb, now())
              ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`;
    return;
  }
  await updateFileDb((db) => {
    db.kv[key] = value;
  });
}

export async function addSubmission(kind: SubmissionKind, data: Record<string, unknown>, fileId?: string): Promise<string> {
  assertWritable();
  const id = randomUUID();
  if (sql) {
    await ensureSchema();
    await sql`INSERT INTO submissions (id, kind, data, file_id) VALUES (${id}, ${kind}, ${JSON.stringify(data)}::jsonb, ${fileId ?? null})`;
    return id;
  }
  await updateFileDb((db) => {
    db.submissions.unshift({ id, kind, status: "new", data, fileId: fileId ?? null, createdAt: new Date().toISOString() });
  });
  return id;
}

export async function listSubmissions(kind: SubmissionKind): Promise<Submission[]> {
  if (storageStatus().mode === "none") return [];
  if (sql) {
    await ensureSchema();
    const rows = (await sql`SELECT * FROM submissions WHERE kind = ${kind} ORDER BY created_at DESC LIMIT 1000`) as SubRow[];
    return rows.map(fromRow);
  }
  return (await readFileDb()).submissions.filter((s) => s.kind === kind);
}

export async function countSubmissions(): Promise<Record<SubmissionKind, { total: number; new: number }>> {
  const out: Record<SubmissionKind, { total: number; new: number }> = {
    request: { total: 0, new: 0 },
    application: { total: 0, new: 0 },
    subscriber: { total: 0, new: 0 },
  };
  if (storageStatus().mode === "none") return out;
  if (sql) {
    await ensureSchema();
    const rows = (await sql`SELECT kind, count(*)::int AS total, count(*) FILTER (WHERE status = 'new')::int AS fresh FROM submissions GROUP BY kind`) as {
      kind: SubmissionKind;
      total: number;
      fresh: number;
    }[];
    for (const r of rows) if (out[r.kind]) out[r.kind] = { total: r.total, new: r.fresh };
    return out;
  }
  for (const s of (await readFileDb()).submissions) {
    out[s.kind].total++;
    if (s.status === "new") out[s.kind].new++;
  }
  return out;
}

/** Submissions per month for the last `months` months (oldest first), counted in Addis Ababa time. */
export async function monthlyCounts(kind: SubmissionKind, months = 12): Promise<{ month: string; count: number }[]> {
  const fmt = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: "Africa/Addis_Ababa" }).slice(0, 7);
  const now = new Date();
  const keys: string[] = [];
  for (let i = months - 1; i >= 0; i--) keys.push(fmt(new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 15))));
  const counts = new Map(keys.map((k) => [k, 0]));
  if (storageStatus().mode === "none") return keys.map((month) => ({ month, count: 0 }));
  if (sql) {
    await ensureSchema();
    const rows = (await sql`SELECT to_char(created_at AT TIME ZONE 'Africa/Addis_Ababa', 'YYYY-MM') AS m, count(*)::int AS n
      FROM submissions WHERE kind = ${kind} AND created_at > now() - interval '13 months' GROUP BY 1`) as { m: string; n: number }[];
    for (const r of rows) if (counts.has(r.m)) counts.set(r.m, r.n);
  } else {
    for (const s of (await readFileDb()).submissions) {
      const m = fmt(new Date(s.createdAt));
      if (s.kind === kind && counts.has(m)) counts.set(m, counts.get(m)! + 1);
    }
  }
  return keys.map((month) => ({ month, count: counts.get(month)! }));
}

export async function setSubmissionStatus(id: string, status: SubmissionStatus) {
  assertWritable();
  if (sql) {
    await ensureSchema();
    await sql`UPDATE submissions SET status = ${status} WHERE id = ${id}`;
    return;
  }
  await updateFileDb((db) => {
    const s = db.submissions.find((x) => x.id === id);
    if (s) s.status = status;
  });
}

export async function deleteSubmission(id: string) {
  assertWritable();
  if (sql) {
    await ensureSchema();
    const rows = (await sql`DELETE FROM submissions WHERE id = ${id} RETURNING file_id`) as { file_id: string | null }[];
    if (rows[0]?.file_id) await sql`DELETE FROM media WHERE id = ${rows[0].file_id}`;
    return;
  }
  await updateFileDb((db) => {
    const s = db.submissions.find((x) => x.id === id);
    if (s?.fileId) delete db.media[s.fileId];
    db.submissions = db.submissions.filter((x) => x.id !== id);
  });
}

export async function putMedia(bytes: Buffer, contentType: string, filename: string, isPublic: boolean): Promise<string> {
  assertWritable();
  const id = randomUUID().replace(/-/g, "");
  const data = bytes.toString("base64");
  if (sql) {
    await ensureSchema();
    await sql`INSERT INTO media (id, content_type, filename, is_public, data) VALUES (${id}, ${contentType}, ${filename}, ${isPublic}, ${data})`;
    return id;
  }
  await updateFileDb((db) => {
    db.media[id] = { id, contentType, filename, isPublic, data };
  });
  return id;
}

export async function getMedia(id: string): Promise<Media | null> {
  if (!/^[a-f0-9]{32}$/.test(id) || storageStatus().mode === "none") return null;
  if (sql) {
    await ensureSchema();
    const rows = (await sql`SELECT id, content_type, filename, is_public, data FROM media WHERE id = ${id}`) as {
      id: string;
      content_type: string;
      filename: string;
      is_public: boolean;
      data: string;
    }[];
    const r = rows[0];
    return r ? { id: r.id, contentType: r.content_type, filename: r.filename, isPublic: r.is_public, bytes: Buffer.from(r.data, "base64") } : null;
  }
  const m = (await readFileDb()).media[id];
  return m ? { id: m.id, contentType: m.contentType, filename: m.filename, isPublic: m.isPublic, bytes: Buffer.from(m.data, "base64") } : null;
}

export async function deleteMedia(id: string) {
  if (!id || !storageStatus().writable) return;
  if (sql) {
    await ensureSchema();
    await sql`DELETE FROM media WHERE id = ${id}`;
    return;
  }
  await updateFileDb((db) => {
    delete db.media[id];
  });
}
