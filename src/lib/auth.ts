import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { sql } from "./db";

export const SESSION_COOKIE = "pm_session";
const DAYS = 30;

export type Profile = {
  id: string;
  email: string;
  username: string;
  phone: string | null;
  role: "user" | "admin";
  seller_status: "none" | "pending" | "verified" | "banned";
  full_name: string | null;
};

const hash = (t: string) => createHash("sha256").update(t).digest("hex");

export async function createSession(userId: string) {
  const token = randomBytes(32).toString("base64url");
  const expires = new Date(Date.now() + DAYS * 86400_000);
  await sql`insert into sessions (token_hash, user_id, expires_at) values (${hash(token)}, ${userId}, ${expires.toISOString()})`;
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", expires,
  });
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) await sql`delete from sessions where token_hash = ${hash(token)}`;
  jar.delete(SESSION_COOKIE);
}

export const getMe = cache(async (): Promise<Profile | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token || !process.env.DATABASE_URL) return null;
  try {
    const rows = await sql`
      select u.id, u.email, u.username, u.phone, u.role, u.seller_status, u.full_name
      from sessions s join users u on u.id = s.user_id
      where s.token_hash = ${hash(token)} and s.expires_at > now()`;
    return (rows[0] as Profile) ?? null;
  } catch {
    return null;
  }
});

export async function requireMe(next = "/mon-compte") {
  const me = await getMe();
  if (!me) redirect(`/connexion?suite=${encodeURIComponent(next)}`);
  return me;
}

export async function requireAdmin() {
  const me = await requireMe("/admin");
  if (me.role !== "admin") redirect("/");
  return me;
}
