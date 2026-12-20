import "server-only";
import { sql } from "./db";

// Contrôles automatiques d'une offre. Si tout est bon, l'offre est publiée tout de suite ;
// sinon elle attend l'admin, avec la raison affichée dans Admin → Annonces.
const RISKY: [RegExp, string][] = [
  [/\b(hack|cheat|triche|aimbot|wall ?hack|mod ?menu|esp|script|bot)\b/i, "triche ou logiciel interdit"],
  [/\b(mot de passe|mdp|password|code otp|code sms)\b/i, "demande ou partage de mot de passe"],
  [/(\+?221[\s.]?)?(7[05678])[\s.]?\d{3}[\s.]?\d{2}[\s.]?\d{2}/, "numéro de téléphone dans l'offre"],
  [/(https?:\/\/|www\.|wa\.me|t\.me|whatsapp|telegram)/i, "lien ou contact externe"],
  [/\b(paie(ment)? direct|hors plateforme|envoie (sur|au) (mon )?(wave|om|orange))/i, "paiement hors PlayMarket"],
];

export async function autoReview(l: { sellerId: string; sellerStatus: string; game: string; kind: string; text: string; price: number }) {
  const reasons: string[] = [];
  if (l.sellerStatus !== "verified") reasons.push("vendeur pas encore vérifié");
  for (const [re, why] of RISKY) if (re.test(l.text)) reasons.push(why);
  if (l.price > 1_000_000) reasons.push("prix très élevé");
  if (l.kind === "account") {
    const [p] = await sql`select accounts from game_policies where game = ${l.game}`;
    if (p?.accounts !== "allowed") reasons.push("vente de comptes sur validation pour ce jeu");
  }
  const [r] = await sql`select
      (select count(*)::int from reports rp join listings li on li.id = rp.listing_id where li.seller_id = ${l.sellerId} and rp.status = 'open') as reports,
      (select count(*)::int from orders where seller_id = ${l.sellerId} and status = 'dispute') as disputes`;
  if (Number(r.reports) >= 2) reasons.push("signalements en cours sur ce vendeur");
  if (Number(r.disputes) >= 1) reasons.push("litige en cours");
  return { publish: reasons.length === 0, reasons };
}

// Signalements : à partir de 3 membres différents, l'offre est masquée en attendant l'admin.
export const AUTO_HIDE_REPORTS = 3;
