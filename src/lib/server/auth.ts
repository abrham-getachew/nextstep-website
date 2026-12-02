import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

/**
 * Single-admin login for the dashboard.
 * Credentials come from environment variables (never from the code):
 *   ADMIN_USERNAME, ADMIN_PASSWORD, AUTH_SECRET (32+ random characters, signs the session cookie)
 */

export const SESSION_COOKIE = "ns_admin";
const SESSION_HOURS = 8;

export function authConfigured() {
  return Boolean(process.env.ADMIN_USERNAME && process.env.ADMIN_PASSWORD && (process.env.AUTH_SECRET?.length ?? 0) >= 32);
}

function sign(payload: string) {
  return createHmac("sha256", process.env.AUTH_SECRET!).update(payload).digest("base64url");
}

function safeEqual(a: string, b: string) {
  // Compare HMACs of both values so lengths always match and timing reveals nothing.
  const key = process.env.AUTH_SECRET ?? "x";
  const ha = createHmac("sha256", key).update(a).digest();
  const hb = createHmac("sha256", key).update(b).digest();
  return timingSafeEqual(ha, hb);
}

export function checkCredentials(username: string, password: string) {
  if (!authConfigured()) return false;
  // Evaluate both so a wrong username takes as long as a wrong password.
  const u = safeEqual(username.trim().toLowerCase(), process.env.ADMIN_USERNAME!.trim().toLowerCase());
  const p = safeEqual(password, process.env.ADMIN_PASSWORD!);
  return u && p;
}

export function createSessionToken() {
  const payload = Buffer.from(JSON.stringify({ sub: process.env.ADMIN_USERNAME, exp: Date.now() + SESSION_HOURS * 3600_000 })).toString("base64url");
  return { token: `${payload}.${sign(payload)}`, maxAge: SESSION_HOURS * 3600 };
}

function verifyToken(token: string | undefined) {
  if (!token || !authConfigured()) return null;
  const [payload, sig] = token.split(".");
  if (!payload || !sig || !safeEqual(sig, sign(payload))) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString()) as { sub: string; exp: number };
    if (typeof data.exp !== "number" || data.exp < Date.now()) return null;
    return data;
  } catch {
    return null;
  }
}

export async function getSession() {
  return verifyToken((await cookies()).get(SESSION_COOKIE)?.value);
}

/** Use at the top of every admin page and server action. */
export async function requireAdmin() {
  const session = await getSession();
  if (!session) redirect("/admin/login");
  return session;
}
