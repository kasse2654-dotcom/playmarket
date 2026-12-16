"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createSession, destroySession, getMe } from "@/lib/auth";
import { GAMES, PAYMENTS_OPEN } from "@/lib/constants";
import { dbError, sql } from "@/lib/db";

export type FormState = { error?: string; ok?: string } | undefined;

const safeNext = (v: FormDataEntryValue | null) => {
  const s = String(v ?? "");
  return s.startsWith("/") && !s.startsWith("//") ? s : "/mon-compte";
};
const isUuid = (s: string) => /^[0-9a-f-]{36}$/.test(s);
const BLOB_HOST = /^https:\/\/[a-z0-9]+\.public\.blob\.vercel-storage\.com\//;

// ---------- Comptes ----------
export async function signUp(_: FormState, fd: FormData): Promise<FormState> {
  const username = String(fd.get("username") ?? "").trim();
  const phone = String(fd.get("phone") ?? "").replace(/[\s.-]/g, "");
  const email = String(fd.get("email") ?? "").trim().toLowerCase();
  const password = String(fd.get("password") ?? "");
  if (!/^[a-zA-Z0-9_]{3,24}$/.test(username)) return { error: "Pseudo : 3 à 24 lettres, chiffres ou _." };
  if (!/^\+?\d{9,13}$/.test(phone)) return { error: "Numéro de téléphone invalide." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "E-mail invalide." };
  if (password.length < 8) return { error: "Le mot de passe doit faire au moins 8 caractères." };
  const taken = await sql`select email, username from users where email = ${email} or lower(username) = lower(${username})`;
  if (taken.some((t) => t.email === email)) return { error: "Cet e-mail a déjà un compte." };
  if (taken.length) return { error: "Ce pseudo est déjà pris." };
  const hash = await bcrypt.hash(password, 10);
  const admin = process.env.ADMIN_EMAIL && process.env.ADMIN_EMAIL.toLowerCase() === email ? "admin" : "user";
  const [u] = await sql`insert into users (email, password_hash, username, phone, role)
    values (${email}, ${hash}, ${username}, ${phone}, ${admin}) returning id`;
  await createSession(String(u.id));
  redirect(safeNext(fd.get("suite")));
}

export async function signIn(_: FormState, fd: FormData): Promise<FormState> {
  const email = String(fd.get("email") ?? "").trim().toLowerCase();
  const password = String(fd.get("password") ?? "");
  const [u] = await sql`select id, password_hash from users where email = ${email}`;
  if (!u || !(await bcrypt.compare(password, String(u.password_hash)))) return { error: "E-mail ou mot de passe incorrect." };
  await createSession(String(u.id));
  redirect(safeNext(fd.get("suite")));
}

export async function signOut() {
  await destroySession();
  redirect("/");
}

// ---------- Vendeurs ----------
export async function requestVerification(_: FormState, fd: FormData): Promise<FormState> {
  const me = await getMe();
  if (!me) return { error: "Connecte-toi d'abord." };
  const fullName = String(fd.get("full_name") ?? "").trim();
  const doc = fd.get("doc");
  if (fullName.length < 4) return { error: "Indique ton nom complet." };
  if (!(doc instanceof File) || doc.size === 0) return { error: "Ajoute la photo de ta pièce d'identité." };
  if (!doc.type.startsWith("image/")) return { error: "La pièce doit être une photo (JPG, PNG)." };
  if (doc.size > 3.5 * 1024 * 1024) return { error: "Photo trop lourde (3 Mo maximum)." };
  const bytes = Buffer.from(await doc.arrayBuffer());
  await sql`update users set full_name = ${fullName}, id_doc = ${bytes}, id_doc_type = ${doc.type}, seller_status = 'pending'
    where id = ${me.id} and seller_status in ('none','pending')`;
  revalidatePath("/vendre");
  return { ok: "Demande envoyée. On vérifie ta pièce sous 24 h." };
}

// ---------- Annonces ----------
export async function createListing(_: FormState, fd: FormData): Promise<FormState> {
  const me = await getMe();
  if (!me) return { error: "Connecte-toi d'abord." };
  if (me.seller_status === "none" || me.seller_status === "banned") return { error: "Vérifie d'abord ton identité." };
  const game = String(fd.get("game") ?? "");
  const kind = String(fd.get("kind") ?? "account");
  const title = String(fd.get("title") ?? "").trim();
  const description = String(fd.get("description") ?? "").trim().slice(0, 2000);
  const level = String(fd.get("level") ?? "").trim().slice(0, 40) || null;
  const price = Number(String(fd.get("price") ?? "").replace(/\s/g, ""));
  const highlights = String(fd.get("highlights") ?? "").split("\n").map((s) => s.trim().slice(0, 60)).filter(Boolean).slice(0, 6);
  const images = fd.getAll("images").map(String).filter((u) => BLOB_HOST.test(u)).slice(0, 6);
  if (!GAMES.some((g) => g.slug === game)) return { error: "Choisis un jeu." };
  if (!["account", "topup", "service"].includes(kind)) return { error: "Type d'annonce inconnu." };
  if (title.length < 4 || title.length > 80) return { error: "Le titre doit faire entre 4 et 80 caractères." };
  if (!Number.isInteger(price) || price < 500 || price > 5_000_000) return { error: "Prix entre 500 et 5 000 000 FCFA." };
  if (kind === "account" && images.length === 0) return { error: "Ajoute au moins une capture du compte." };
  await sql`insert into listings (seller_id, game, kind, title, description, level, highlights, price, images)
    values (${me.id}, ${game}, ${kind}, ${title}, ${description}, ${level}, ${highlights}, ${price}, ${images})`;
  revalidatePath("/mon-compte");
  redirect("/mon-compte?publie=1");
}

// ---------- Commandes ----------
export async function buy(fd: FormData) {
  const listing = String(fd.get("listing"));
  if (!isUuid(listing)) redirect("/comptes");
  if (!PAYMENTS_OPEN) redirect(`/annonce/${listing}`);
  const me = await getMe();
  if (!me) redirect(`/connexion?suite=/annonce/${listing}`);
  let id: string;
  try {
    const [r] = await sql`select create_order(${me.id}, ${listing}) as id`;
    id = String(r.id);
  } catch (e) {
    redirect(`/annonce/${listing}?erreur=${encodeURIComponent(dbError(e))}`);
  }
  redirect(`/commande/${id}`);
}

export async function orderAction(_: FormState, fd: FormData): Promise<FormState> {
  const me = await getMe();
  if (!me) return { error: "Connecte-toi d'abord." };
  const id = String(fd.get("order"));
  if (!isUuid(id)) return { error: "Commande inconnue." };
  const a = me.id;
  try {
    switch (String(fd.get("action"))) {
      case "pay": await sql`select submit_payment(${a}, ${id}, ${String(fd.get("method"))}, ${String(fd.get("ref") ?? "")})`; break;
      case "deliver": await sql`select seller_mark_delivered(${a}, ${id})`; break;
      case "secure": await sql`select buyer_mark_secured(${a}, ${id})`; break;
      case "dispute": await sql`select open_dispute(${a}, ${id}, ${String(fd.get("reason") ?? "")})`; break;
      case "cancel": await sql`select cancel_order(${a}, ${id})`; break;
      case "confirm": await sql`select admin_confirm_payment(${a}, ${id})`; break;
      case "complete": await sql`select admin_complete(${a}, ${id})`; break;
      case "refund": await sql`select admin_refund(${a}, ${id}, ${String(fd.get("note") ?? "") || null})`; break;
      default: return { error: "Action inconnue." };
    }
  } catch (e) {
    return { error: dbError(e) };
  }
  revalidatePath(`/commande/${id}`);
  revalidatePath("/admin");
  return { ok: "C'est noté." };
}

export async function leaveReview(_: FormState, fd: FormData): Promise<FormState> {
  const me = await getMe();
  const order = String(fd.get("order"));
  const rating = Number(fd.get("rating"));
  if (!me || !isUuid(order)) return { error: "Connecte-toi d'abord." };
  if (!(rating >= 1 && rating <= 5)) return { error: "Choisis une note." };
  const comment = String(fd.get("comment") ?? "").trim().slice(0, 500) || null;
  const rows = await sql`
    insert into reviews (order_id, buyer_id, seller_id, rating, comment)
    select o.id, o.buyer_id, o.seller_id, ${rating}, ${comment} from orders o
    where o.id = ${order} and o.buyer_id = ${me.id} and o.status = 'completed'
    on conflict (order_id) do nothing returning id`;
  revalidatePath(`/commande/${order}`);
  return rows.length ? { ok: "Merci pour ton avis !" } : { error: "Avis déjà laissé ou impossible." };
}

// ---------- Admin ----------
async function admin() {
  const me = await getMe();
  if (me?.role !== "admin") throw new Error("Réservé à l'admin");
  return me;
}

export async function adminListing(fd: FormData) {
  await admin();
  const status = String(fd.get("status"));
  const id = String(fd.get("id"));
  if (!["active", "rejected", "hidden"].includes(status) || !isUuid(id)) return;
  await sql`update listings set status = ${status} where id = ${id}`;
  revalidatePath("/admin");
}

export async function adminSeller(fd: FormData) {
  await admin();
  const status = String(fd.get("status"));
  const id = String(fd.get("id"));
  if (!["none", "verified", "banned"].includes(status) || !isUuid(id)) return;
  await sql`update users set seller_status = ${status} where id = ${id}`;
  if (status === "banned") await sql`update listings set status = 'hidden' where seller_id = ${id} and status in ('pending','active')`;
  revalidatePath("/admin");
}
