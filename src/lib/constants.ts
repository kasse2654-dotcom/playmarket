export const GAMES = [
  { slug: "free-fire", name: "Free Fire", short: "FF", color: "#ff7a1a", currency: "diamants" },
  { slug: "efootball", name: "eFootball", short: "eF", color: "#2f7cf6", currency: "coins" },
  { slug: "cod-mobile", name: "COD Mobile", short: "CoD", color: "#8a9a5b", currency: "CP" },
  { slug: "pubg-mobile", name: "PUBG Mobile", short: "PG", color: "#e0a526", currency: "UC" },
] as const;

export type GameSlug = (typeof GAMES)[number]["slug"];
export const gameBySlug = (s: string) => GAMES.find((g) => g.slug === s);

export const KINDS = { account: "Compte", topup: "Recharge", service: "Service" } as const;

export const ORDER_STATUS: Record<string, { label: string; tone: "wait" | "ok" | "warn" | "bad" | "done" }> = {
  awaiting_payment: { label: "En attente du paiement", tone: "wait" },
  payment_sent: { label: "Paiement en vérification", tone: "wait" },
  paid: { label: "Payé, argent bloqué", tone: "ok" },
  delivered: { label: "Accès livrés", tone: "ok" },
  secured: { label: "Garantie 48 h en cours", tone: "ok" },
  completed: { label: "Vente terminée", tone: "done" },
  dispute: { label: "Litige en cours", tone: "warn" },
  refunded: { label: "Remboursé", tone: "bad" },
  cancelled: { label: "Annulée", tone: "bad" },
};

export const ORDER_STEPS = ["awaiting_payment", "paid", "delivered", "secured", "completed"] as const;

export const COMMISSION_RATE = 0.08;
export const commissionOf = (price: number) => Math.max(Math.round(price * COMMISSION_RATE), 500);

export const PAY_NUMBERS = {
  wave: process.env.NEXT_PUBLIC_WAVE_NUMBER || "",
  orange: process.env.NEXT_PUBLIC_OM_NUMBER || "",
};
export const WHATSAPP = process.env.NEXT_PUBLIC_WHATSAPP || "";

export const fcfa = (n: number) =>
  new Intl.NumberFormat("fr-FR").format(n).replace(/ | /g, " ") + " FCFA";

export const imageUrl = (path: string) =>
  path.startsWith("http")
    ? path
    : `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/listing-images/${path}`;

export const isPast = (d: string | null) => (d ? new Date(d).getTime() < Date.now() : false);
