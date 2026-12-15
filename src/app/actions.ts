"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { GAMES } from "@/lib/constants";

export type FormState = { error?: string; ok?: string } | undefined;

const safeNext = (v: FormDataEntryValue | null) => {
  const s = String(v ?? "");
  return s.startsWith("/") && !s.startsWith("//") ? s : "/mon-compte";
};

// ---------- Comptes ----------
export async function signUp(_: FormState, fd: FormData): Promise<FormState> {
  const username = String(fd.get("username") ?? "").trim();
  const phone = String(fd.get("phone") ?? "").replace(/\s/g, "");
  const email = String(fd.get("email") ?? "").trim();
  const password = String(fd.get("password") ?? "");
  if (!/^[a-zA-Z0-9_]{3,24}$/.test(username)) return { error: "Pseudo : 3 à 24 lettres, chiffres ou _." };
  if (!/^\+?\d{9,13}$/.test(phone)) return { error: "Numéro de téléphone invalide." };
  if (password.length < 8) return { error: "Le mot de passe doit faire au moins 8 caractères." };
  const supabase = await createClient();
  const { data: taken } = await supabase.from("profiles").select("id").ilike("username", username).maybeSingle();
  if (taken) return { error: "Ce pseudo est déjà pris." };
  const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { username, phone } } });
  if (error) return { error: error.message.includes("registered") ? "Cet e-mail a déjà un compte." : "Inscription impossible. Réessaie." };
  if (!data.session) return { ok: "Compte créé ! Ouvre l'e-mail de confirmation, puis connecte-toi." };
  redirect(safeNext(fd.get("suite")));
}

export async function signIn(_: FormState, fd: FormData): Promise<FormState> {
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: String(fd.get("email") ?? "").trim(),
    password: String(fd.get("password") ?? ""),
  });
  if (error) return { error: "E-mail ou mot de passe incorrect." };
  redirect(safeNext(fd.get("suite")));
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}

// ---------- Annonces ----------
export async function createListing(_: FormState, fd: FormData): Promise<FormState> {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { error: "Connecte-toi d'abord." };
  const game = String(fd.get("game") ?? "");
  const kind = String(fd.get("kind") ?? "account");
  const title = String(fd.get("title") ?? "").trim();
  const description = String(fd.get("description") ?? "").trim();
  const level = String(fd.get("level") ?? "").trim() || null;
  const price = Number(String(fd.get("price") ?? "").replace(/\s/g, ""));
  const highlights = String(fd.get("highlights") ?? "")
    .split("\n").map((s) => s.trim()).filter(Boolean).slice(0, 6);
  const images = fd.getAll("images").map(String).filter(Boolean).slice(0, 6);
  if (!GAMES.some((g) => g.slug === game)) return { error: "Choisis un jeu." };
  if (!["account", "topup", "service"].includes(kind)) return { error: "Type d'annonce inconnu." };
  if (title.length < 4) return { error: "Donne un titre plus précis." };
  if (!Number.isInteger(price) || price < 500) return { error: "Prix minimum : 500 FCFA." };
  if (kind === "account" && images.length === 0) return { error: "Ajoute au moins une capture du compte." };
  const { error } = await supabase.from("listings").insert({
    seller_id: auth.user.id, game, kind, title, description, level, highlights, price, images,
  });
  if (error) return { error: "Publication impossible. Vérifie les champs et réessaie." };
  revalidatePath("/mon-compte");
  redirect("/mon-compte?publie=1");
}

export async function requestVerification(_: FormState, fd: FormData): Promise<FormState> {
  const supabase = await createClient();
  const fullName = String(fd.get("full_name") ?? "").trim();
  const doc = String(fd.get("doc_path") ?? "");
  if (fullName.length < 4) return { error: "Indique ton nom complet." };
  if (!doc) return { error: "Ajoute la photo de ta pièce d'identité." };
  const { error } = await supabase.rpc("request_seller_verification", { p_full_name: fullName, p_doc_path: doc });
  if (error) return { error: error.message };
  revalidatePath("/vendre");
  return { ok: "Demande envoyée. On vérifie ta pièce sous 24 h." };
}

// ---------- Commandes ----------
export async function buy(fd: FormData) {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  const listing = String(fd.get("listing"));
  if (!auth.user) redirect(`/connexion?suite=/annonce/${listing}`);
  const { data, error } = await supabase.rpc("create_order", { p_listing: listing });
  if (error) redirect(`/annonce/${listing}?erreur=${encodeURIComponent(error.message)}`);
  redirect(`/commande/${data}`);
}

async function orderRpc(fn: string, args: Record<string, unknown>, orderId: string): Promise<FormState> {
  const supabase = await createClient();
  const { error } = await supabase.rpc(fn, args);
  revalidatePath(`/commande/${orderId}`);
  revalidatePath("/admin");
  return error ? { error: error.message } : { ok: "C'est noté." };
}

export async function orderAction(_: FormState, fd: FormData): Promise<FormState> {
  const id = String(fd.get("order"));
  const action = String(fd.get("action"));
  switch (action) {
    case "pay":
      return orderRpc("submit_payment", { p_order: id, p_method: fd.get("method"), p_ref: fd.get("ref") }, id);
    case "deliver":
      return orderRpc("seller_mark_delivered", { p_order: id }, id);
    case "secure":
      return orderRpc("buyer_mark_secured", { p_order: id }, id);
    case "dispute":
      return orderRpc("open_dispute", { p_order: id, p_reason: fd.get("reason") }, id);
    case "cancel":
      return orderRpc("cancel_order", { p_order: id }, id);
    case "confirm":
      return orderRpc("admin_confirm_payment", { p_order: id }, id);
    case "complete":
      return orderRpc("admin_complete", { p_order: id }, id);
    case "refund":
      return orderRpc("admin_refund", { p_order: id, p_note: fd.get("note") || null }, id);
    default:
      return { error: "Action inconnue." };
  }
}

export async function leaveReview(_: FormState, fd: FormData): Promise<FormState> {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  const order = String(fd.get("order"));
  const rating = Number(fd.get("rating"));
  if (!auth.user || !(rating >= 1 && rating <= 5)) return { error: "Choisis une note." };
  const { error } = await supabase.from("reviews").insert({
    order_id: order, buyer_id: auth.user.id, seller_id: String(fd.get("seller")), rating,
    comment: String(fd.get("comment") ?? "").trim().slice(0, 500) || null,
  });
  revalidatePath(`/commande/${order}`);
  return error ? { error: "Avis déjà laissé ou impossible." } : { ok: "Merci pour ton avis !" };
}

// ---------- Admin ----------
export async function adminListing(fd: FormData) {
  const supabase = await createClient();
  const status = String(fd.get("status"));
  if (!["active", "rejected", "hidden"].includes(status)) return;
  await supabase.from("listings").update({ status }).eq("id", String(fd.get("id")));
  revalidatePath("/admin");
}

export async function adminSeller(fd: FormData) {
  const supabase = await createClient();
  await supabase.rpc("admin_set_seller_status", { p_user: String(fd.get("id")), p_status: String(fd.get("status")) });
  revalidatePath("/admin");
}
