import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

// 221 Pay (https://221.orvlabs.com/en/pay) : encaisse par Wave ou Orange Money au Sénégal.
// Clés dans les variables d'environnement Vercel : PAY221_API_KEY et PAY221_WEBHOOK_SECRET.
const API = process.env.PAY221_API_URL ?? "https://apps.orvlabs.com/v1";
export const PAY221_READY = Boolean(process.env.PAY221_API_KEY);
export const PAY221_RAILS = { sn_wave: "Wave", sn_orange: "Orange Money" } as const;
export type Rail = keyof typeof PAY221_RAILS;
export const REF_PREFIX = "221:";

export type Pay221Payment = {
  id: string;
  status: "created" | "pending" | "confirmed" | "failed" | "expired" | "unknown";
  amount: string;
  currency: string;
  rail: string;
  merchant_reference: string;
  checkout_url: string;
  livemode: boolean;
};

async function call(path: string, init: { method: "GET" | "POST"; body?: unknown; idempotencyKey?: string }) {
  const key = process.env.PAY221_API_KEY;
  if (!key) throw new Error("221 Pay non configuré");
  const headers: Record<string, string> = { Authorization: `Bearer ${key}`, "Content-Type": "application/json" };
  if (init.idempotencyKey) headers["Idempotency-Key"] = init.idempotencyKey;
  const res = await fetch(API + path, {
    method: init.method,
    headers,
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
    cache: "no-store",
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`221 Pay ${res.status} ${JSON.stringify(json).slice(0, 200)}`);
  return json;
}

export function createPayment(o: { orderId: string; amount: number; rail: Rail; phone: string; returnUrl: string }) {
  const ref = `${o.orderId}.${Date.now()}`;
  return call("/payments", {
    method: "POST",
    idempotencyKey: ref,
    body: {
      amount: String(Math.round(o.amount)),
      currency: "XOF",
      rail: o.rail,
      merchant_reference: ref,
      return_url: o.returnUrl,
      customer_phone: o.phone,
    },
  }) as Promise<Pay221Payment>;
}

export function getPayment(id: string) {
  return call(`/payments/${encodeURIComponent(id)}`, { method: "GET" }) as Promise<Pay221Payment>;
}

// Un paiement confirmé pour cette commande : même référence, en FCFA.
export function paidFor(p: Pay221Payment, orderId: string) {
  return p.status === "confirmed" && p.currency === "XOF" && p.merchant_reference.split(".")[0] === orderId;
}

export function methodOf(rail: string) {
  return rail === "sn_orange" ? "orange-money" : "wave";
}

// En-têtes X-221-Timestamp et X-221-Signature (v1=HMAC-SHA256 hex de "timestamp.corps brut").
export function verifyWebhook(raw: string, h: Headers) {
  const secret = process.env.PAY221_WEBHOOK_SECRET;
  const t = h.get("x-221-timestamp");
  const sig = h.get("x-221-signature");
  if (!secret || !t || !sig) return false;
  const age = Math.floor(Date.now() / 1000) - Number(t);
  if (!(age <= 300 && age >= -30)) return false;
  const want = Buffer.from("v1=" + createHmac("sha256", secret).update(`${t}.${raw}`).digest("hex"));
  return sig
    .split(",")
    .map((s) => Buffer.from(s.trim()))
    .some((given) => given.length === want.length && timingSafeEqual(given, want));
}
