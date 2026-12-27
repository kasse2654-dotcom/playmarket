import "server-only";
import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { sql } from "./db";

const hash = (t: string) => createHash("sha256").update(t).digest("hex");

// Empreinte bcrypt d'un mot de passe au hasard, qui n'appartient à aucun compte.
export const FAKE_HASH = "$2b$10$OU0zgH/tbry/jV4PzocRK.5ZohC560fVl8HSz8Yz6JQQnphvQzCNC";

// Sur Vercel, ces en-têtes sont écrits par la plateforme : le visiteur ne peut pas les falsifier.
async function keys(email: string) {
  const h = await headers();
  const ip = h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0].trim() ?? "inconnue";
  return { pair: hash(`compte|${email}|${ip}`), ip: hash(`ip|${ip}`) };
}

// Compte l'essai et dit s'il est permis (règles dans db/schema.sql, fonction login_allowed).
export async function loginAllowed(email: string) {
  const k = await keys(email);
  const [r] = await sql`select login_allowed(${k.pair}, ${k.ip}) as ok`;
  return r.ok === true;
}

// Connexion réussie : on remet à zéro les essais de ce compte depuis cette adresse.
export async function clearLoginAttempts(email: string) {
  const k = await keys(email);
  await sql`delete from login_attempts where key = ${k.pair}`;
}
