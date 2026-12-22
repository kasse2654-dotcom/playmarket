export const GAMES = [
  { slug: "free-fire", image: "/games/free-fire.jpg", genre: "Battle royale", name: "Free Fire", short: "FF", color: "#ff7a1a", currency: "diamants" },
  { slug: "efootball", image: "/games/efootball.jpg", genre: "Football", name: "eFootball", short: "eF", color: "#2f7cf6", currency: "coins" },
  { slug: "fc-mobile", image: "/games/fc-mobile.jpg", genre: "Football e-sport", name: "EA FC Mobile", short: "FC", color: "#22c55e", currency: "FC Points" },
  { slug: "cod-mobile", image: "/games/cod-mobile.jpg", genre: "FPS militaire", name: "COD Mobile", short: "CoD", color: "#8a9a5b", currency: "CP" },
  { slug: "pubg-mobile", image: "/games/pubg-mobile.jpg", genre: "Battle royale réaliste", name: "PUBG Mobile", short: "PG", color: "#e0a526", currency: "UC" },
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
export const PAY_LABEL = PAY_NUMBERS.orange ? "Wave ou Orange Money" : "Wave";
export const WHATSAPP = process.env.NEXT_PUBLIC_WHATSAPP || "";

export const fcfa = (n: number) =>
  new Intl.NumberFormat("fr-FR").format(n).replace(/ | /g, " ") + " FCFA";

export const imageUrl = (url: string) => url;

export const isPast = (d: string | null) => (d ? new Date(d).getTime() < Date.now() : false);

// Les achats restent fermés tant qu'un prestataire de paiement agréé n'est pas branché
// (cahier des charges V2, §12.3 : jamais de fonds clients sur un compte Wave personnel).
export const PAYMENTS_OPEN = process.env.PAYMENTS_OPEN === "true";

export const CATEGORIES = [
  { slug: "coaching", name: "Coaching", d: "Séances individuelles, analyse de tes matchs, conseils tactiques.", icon: "M12 3l9 5-9 5-9-5z M7 10.5V15c0 1.5 2.2 3 5 3s5-1.5 5-3v-4.5" },
  { slug: "design", name: "Design gaming", d: "Logos d'équipe, bannières, affiches de tournoi, identités.", icon: "M4 20l4-1 11-11-3-3L5 16z M14 6l3 3" },
  { slug: "contenu", name: "Création de contenu", d: "Montage, miniatures, habillage de chaîne, TikTok et YouTube.", icon: "M3 6h13v12H3z M16 10l5-3v10l-5-3" },
  { slug: "esport", name: "E-sport et événements", d: "Organisation de tournois, arbitrage, services aux équipes.", icon: "M8 4h8v5a4 4 0 0 1-8 0z M8 6H4a3 3 0 0 0 4 4 M16 6h4a3 3 0 0 1-4 4 M12 13v4 M8 20h8" },
  { slug: "produits", name: "Produits gaming", d: "Accessoires, périphériques et produits numériques autorisés.", icon: "M6 9h12a3 3 0 0 1 3 3l-1 5a2 2 0 0 1-3.5 1L15 16H9l-1.5 2A2 2 0 0 1 4 17l-1-5a3 3 0 0 1 3-3z M8 12v2 M7 13h2 M16 12.5h.01 M17.5 14h.01" },
  { slug: "autres", name: "Autres services", d: "Prestations gaming sur mesure, validées par la modération.", icon: "M12 3v4 M12 17v4 M3 12h4 M17 12h4 M6 6l2.5 2.5 M15.5 15.5L18 18 M6 18l2.5-2.5 M15.5 8.5L18 6" },
] as const;
