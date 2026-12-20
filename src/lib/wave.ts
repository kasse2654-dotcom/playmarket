import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

// API Wave Checkout (https://docs.wave.com/checkout). Clés dans les variables d'environnement Vercel.
const API = "https://api.wave.com/v1";
export const WAVE_READY = Boolean(process.env.WAVE_API_KEY);

export type WaveSession = {
  id: string;
  amount: string;
  currency: string;
  checkout_status: "open" | "complete" | "expired";
  payment_status: "processing" | "cancelled" | "succeeded";
  client_reference: string | null;
  transaction_id: string | null;
  wave_launch_url: string;
  when_expires: string;
};

function hmac(secret: string, payload: string) {
  return createHmac("sha256", secret).update(payload).digest("hex");
}

async function call(path: string, init: { method: "GET" | "POST"; body?: unknown }) {
  const key = process.env.WAVE_API_KEY;
  if (!key) throw new Error("Paiement Wave non configuré");
  const body = init.body === undefined ? "" : JSON.stringify(init.body);
  const headers: Record<string, string> = { Authorization: `Bearer ${key}`, "Content-Type": "application/json" };
  // Signature des requêtes : seulement si elle a été activée sur la clé dans le portail Wave.
  const signing = process.env.WAVE_SIGNING_SECRET;
  if (signing) {
    const t = Math.floor(Date.now() / 1000).toString();
    headers["Wave-Signature"] = `t=${t},v1=${hmac(signing, t + body)}`;
  }
  const res = await fetch(API + path, { method: init.method, headers, body: init.method === "POST" ? body : undefined, cache: "no-store" });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`Wave ${res.status} ${(json as { code?: string }).code ?? ""}`.trim());
  return json;
}

export function createCheckout(o: { amount: number; reference: string; successUrl: string; errorUrl: string }) {
  return call("/checkout/sessions", {
    method: "POST",
    body: { amount: String(Math.round(o.amount)), currency: "XOF", client_reference: o.reference, success_url: o.successUrl, error_url: o.errorUrl },
  }) as Promise<WaveSession>;
}

export function getCheckout(id: string) {
  return call(`/checkout/sessions/${encodeURIComponent(id)}`, { method: "GET" }) as Promise<WaveSession>;
}

// Vérifie un webhook Wave. Deux modes possibles dans le portail :
// « Signing secret » (en-tête Wave-Signature: t=…,v1=…) ou « Shared secret » (Authorization: Bearer …).
export function verifyWebhook(raw: string, h: Headers) {
  const secret = process.env.WAVE_WEBHOOK_SECRET;
  if (!secret) return false;
  const sig = h.get("wave-signature");
  if (sig) {
    const parts = sig.split(",").map((p) => p.trim().split("="));
    const t = parts.find(([k]) => k === "t")?.[1];
    const v1 = parts.filter(([k]) => k === "v1").map(([, v]) => v);
    if (!t || v1.length === 0) return false;
    const age = Math.floor(Date.now() / 1000) - Number(t);
    if (!(age <= 300 && age >= -30)) return false;
    const expected = [hmac(secret, t + raw), hmac(secret, `${t}.${raw}`)];
    return v1.some((v) => expected.some((e) => e.length === v.length && timingSafeEqual(Buffer.from(e), Buffer.from(v))));
  }
  const auth = h.get("authorization") ?? "";
  const given = Buffer.from(auth.replace(/^Bearer\s+/i, ""));
  const want = Buffer.from(secret);
  return given.length === want.length && timingSafeEqual(given, want);
}
