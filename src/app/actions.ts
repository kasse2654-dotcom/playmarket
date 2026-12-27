"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createSession, destroySession, getMe } from "@/lib/auth";
import { clearLoginAttempts, FAKE_HASH, loginAllowed } from "@/lib/login-limit";
import { GAMES, PAYMENTS_OPEN } from "@/lib/constants";
import { dbError, sql } from "@/lib/db";
import { AUTO_HIDE_REPORTS, autoReview } from "@/lib/moderation";
import { createCheckout } from "@/lib/wave";
import { createPayment, PAY221_RAILS, REF_PREFIX, type Rail } from "@/lib/pay221";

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
  if (!(await loginAllowed(email))) return { error: "Trop d'essais. Attends 15 minutes avant de réessayer." };
  const [u] = await sql`select id, password_hash from users where email = ${email}`;
  // Même sans compte, on fait un calcul bcrypt : le temps de réponse ne révèle pas si l'e-mail existe.
  const good = await bcrypt.compare(password, String(u?.password_hash ?? FAKE_HASH));
  if (!u || !good) return { error: "E-mail ou mot de passe incorrect." };
  await clearLoginAttempts(email);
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
  const selfie = fd.get("selfie");
  if (fullName.length < 4) return { error: "Indique ton nom complet." };
  for (const [f, name] of [[doc, "la photo de ta pièce d'identité"], [selfie, "ton selfie avec la pièce"]] as const) {
    if (!(f instanceof File) || f.size === 0) return { error: `Ajoute ${name}.` };
    if (!f.type.startsWith("image/")) return { error: "Les photos doivent être des images (JPG, PNG)." };
    if (f.size > 2 * 1024 * 1024) return { error: "Photo trop lourde (2 Mo maximum)." };
  }
  const d = doc as File;
  const s = selfie as File;
  const docBytes = Buffer.from(await d.arrayBuffer());
  const selfieBytes = Buffer.from(await s.arrayBuffer());
  await sql`update users set full_name = ${fullName}, id_doc = ${docBytes}, id_doc_type = ${d.type},
      id_selfie = ${selfieBytes}, id_selfie_type = ${s.type}, seller_status = 'pending'
    where id = ${me.id} and seller_status in ('none','pending')`;
  revalidatePath("/vendre");
  return { ok: "Demande envoyée. On vérifie ton identité sous 24 h." };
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
  if (kind === "account") {
    const [p] = await sql`select accounts from game_policies where game = ${game}`;
    if (!p || p.accounts === "forbidden") return { error: "La vente de comptes est fermée pour ce jeu." };
  }
  const check = await autoReview({ sellerId: me.id, sellerStatus: me.seller_status, game, kind, price, text: [title, description, level ?? "", ...highlights].join("\n") });
  const status = check.publish ? "active" : "pending";
  const note = check.publish ? "Publiée automatiquement" : `À vérifier : ${check.reasons.join(", ")}`;
  await sql`insert into listings (seller_id, game, kind, title, description, level, highlights, price, images, status, review_note)
    values (${me.id}, ${game}, ${kind}, ${title}, ${description}, ${level}, ${highlights}, ${price}, ${images}, ${status}, ${note})`;
  revalidatePath("/mon-compte");
  revalidatePath("/comptes");
  revalidatePath("/");
  revalidateAdmin();
  redirect(check.publish ? "/mon-compte?publie=auto" : "/mon-compte?publie=1");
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
      case "confirm": await sql`select admin_confirm_payment(${a}, ${id})`; await logAdmin(a, "order.payment_confirmed", "commande", id); break;
      case "complete": await sql`select admin_complete(${a}, ${id})`; await logAdmin(a, "order.completed", "commande", id); break;
      case "refund": await sql`select admin_refund(${a}, ${id}, ${String(fd.get("note") ?? "") || null})`; await logAdmin(a, "order.refunded", "commande", id, String(fd.get("note") ?? "") || undefined); break;
      default: return { error: "Action inconnue." };
    }
  } catch (e) {
    return { error: dbError(e) };
  }
  revalidatePath(`/commande/${id}`);
  revalidateAdmin();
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

async function logAdmin(adminId: string, action: string, targetType: string, targetId: string, detail?: string) {
  await sql`insert into admin_logs (admin_id, action, target_type, target_id, detail)
    values (${adminId}, ${action}, ${targetType}, ${targetId}, ${detail ?? null})`;
}

function revalidateAdmin() {
  for (const p of ["/admin", "/admin/annonces", "/admin/vendeurs", "/admin/commandes", "/admin/journal"]) revalidatePath(p);
}

export async function adminListing(fd: FormData) {
  const me = await admin();
  const status = String(fd.get("status"));
  const id = String(fd.get("id"));
  if (!["active", "rejected", "hidden"].includes(status) || !isUuid(id)) return;
  await sql`update listings set status = ${status} where id = ${id}`;
  await logAdmin(me.id, `listing.${status}`, "annonce", id);
  revalidateAdmin();
}

export async function adminSeller(fd: FormData) {
  const me = await admin();
  const status = String(fd.get("status"));
  const id = String(fd.get("id"));
  if (!["none", "verified", "banned"].includes(status) || !isUuid(id)) return;
  await sql`update users set seller_status = ${status} where id = ${id}`;
  if (status === "banned") await sql`update listings set status = 'hidden' where seller_id = ${id} and status in ('pending','active')`;
  // Vérification refusée : on supprime les photos d'identité (politique de confidentialité).
  if (status === "none") await sql`update users set id_doc = null, id_doc_type = null, id_selfie = null, id_selfie_type = null where id = ${id}`;
  await logAdmin(me.id, `seller.${status}`, "vendeur", id);
  revalidateAdmin();
}

export async function adminGamePolicy(fd: FormData) {
  const me = await admin();
  const game = String(fd.get("game"));
  const accounts = String(fd.get("accounts"));
  if (!GAMES.some((g) => g.slug === game) || !["allowed", "review", "forbidden"].includes(accounts)) return;
  await sql`update game_policies set accounts = ${accounts}, updated_at = now(), updated_by = ${me.id} where game = ${game}`;
  if (accounts === "forbidden") await sql`update listings set status = 'hidden' where game = ${game} and kind = 'account' and status in ('pending','active')`;
  await logAdmin(me.id, `game.accounts_${accounts}`, "jeu", game);
  revalidateAdmin();
  revalidatePath("/admin/jeux");
}

// ---------- Signalements ----------
const REPORT_REASONS = ["arnaque", "faux", "interdit", "autre"];
export async function reportListing(_: FormState, fd: FormData): Promise<FormState> {
  const me = await getMe();
  if (!me) return { error: "Connecte-toi pour signaler une annonce." };
  const listing = String(fd.get("listing") ?? "");
  const reason = String(fd.get("reason") ?? "");
  const detail = String(fd.get("detail") ?? "").trim().slice(0, 500) || null;
  if (!REPORT_REASONS.includes(reason)) return { error: "Choisis une raison." };
  const rows = await sql`select seller_id from listings where id = ${listing}`;
  if (!rows[0]) return { error: "Annonce introuvable." };
  if (rows[0].seller_id === me.id) return { error: "Tu ne peux pas signaler ta propre annonce." };
  await sql`insert into reports (listing_id, reporter_id, reason, detail) values (${listing}, ${me.id}, ${reason}, ${detail})
    on conflict (listing_id, reporter_id) do update set reason = excluded.reason, detail = excluded.detail, status = 'open', created_at = now()`;
  const [c] = await sql`select count(*)::int as n from reports where listing_id = ${listing} and status = 'open'`;
  if (Number(c.n) >= AUTO_HIDE_REPORTS)
    await sql`update listings set status = 'hidden', review_note = 'Masquée automatiquement : plusieurs signalements' where id = ${listing} and status = 'active'`;
  revalidateAdmin();
  revalidatePath("/admin/signalements");
  return { ok: "Merci. L'équipe PlayMarket va regarder cette annonce." };
}

export async function adminReport(fd: FormData) {
  const me = await admin();
  const id = String(fd.get("id"));
  const op = String(fd.get("op"));
  const rows = await sql`select listing_id from reports where id = ${id}`;
  if (!rows[0]) return;
  const listing = String(rows[0].listing_id);
  if (op === "hide") {
    await sql`update listings set status = 'hidden' where id = ${listing}`;
    await sql`update reports set status = 'closed' where listing_id = ${listing}`;
    await logAdmin(me.id, "report.listing_hidden", "annonce", listing);
  } else {
    await sql`update reports set status = 'closed' where id = ${id}`;
    await logAdmin(me.id, "report.closed", "annonce", listing);
  }
  revalidateAdmin();
  revalidatePath("/admin/signalements");
}

// ---------- Paiement Wave ----------
export async function payWithWave(fd: FormData) {
  const id = String(fd.get("order"));
  if (!isUuid(id)) redirect("/mon-compte");
  const me = await getMe();
  if (!me) redirect(`/connexion?suite=/commande/${id}`);
  const [o] = await sql`select id, amount, buyer_id, status from orders where id = ${id}`;
  if (!o || o.buyer_id !== me.id || o.status !== "awaiting_payment") redirect(`/commande/${id}`);
  const h = await headers();
  const base = `https://${h.get("x-forwarded-host") ?? h.get("host")}`;
  let url: string;
  try {
    const s = await createCheckout({
      amount: Number(o.amount),
      reference: id,
      successUrl: `${base}/commande/${id}?paiement=ok`,
      errorUrl: `${base}/commande/${id}?paiement=erreur`,
    });
    await sql`update orders set payment_method = 'wave', payment_ref = ${s.id} where id = ${id} and status = 'awaiting_payment'`;
    url = s.wave_launch_url;
  } catch {
    redirect(`/commande/${id}?paiement=indisponible`);
  }
  redirect(url);
}

export async function payWith221(fd: FormData) {
  const id = String(fd.get("order"));
  if (!isUuid(id)) redirect("/mon-compte");
  const me = await getMe();
  if (!me) redirect(`/connexion?suite=/commande/${id}`);
  const rail = String(fd.get("rail")) as Rail;
  const phone = String(fd.get("phone") ?? "").replace(/[^\d+]/g, "");
  if (!(rail in PAY221_RAILS) || !/^(\+?221)?7\d{8}$/.test(phone)) redirect(`/commande/${id}?paiement=numero`);
  const [o] = await sql`select id, amount, buyer_id, status from orders where id = ${id}`;
  if (!o || o.buyer_id !== me.id || o.status !== "awaiting_payment") redirect(`/commande/${id}`);
  const h = await headers();
  const base = `https://${h.get("x-forwarded-host") ?? h.get("host")}`;
  let url: string;
  try {
    const p = await createPayment({ orderId: id, amount: Number(o.amount), rail, phone, returnUrl: `${base}/commande/${id}?paiement=retour` });
    await sql`update orders set payment_method = ${rail === "sn_orange" ? "orange-money" : "wave"}, payment_ref = ${REF_PREFIX + p.id} where id = ${id} and status = 'awaiting_payment'`;
    url = p.checkout_url;
  } catch (e) {
    console.error("221 Pay", e);
    redirect(`/commande/${id}?paiement=indisponible`);
  }
  redirect(url);
}
