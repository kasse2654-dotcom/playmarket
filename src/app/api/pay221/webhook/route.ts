import { sql } from "@/lib/db";
import { getPayment, methodOf, paidFor, REF_PREFIX, verifyWebhook } from "@/lib/pay221";

// 221 Pay appelle cette adresse quand un paiement change d'état.
// On ne croit pas le message : on relit le paiement chez 221 Pay avant de valider la commande.
export async function POST(req: Request) {
  const raw = await req.text();
  if (!verifyWebhook(raw, req.headers)) return new Response("signature invalide", { status: 401 });
  let ev: { type?: string; object_type?: string; object_id?: string };
  try {
    ev = JSON.parse(raw);
  } catch {
    return new Response("json invalide", { status: 400 });
  }
  if (ev.type !== "payment.succeeded" || ev.object_type !== "payment" || !ev.object_id) return new Response("ok");
  let p;
  try {
    p = await getPayment(ev.object_id);
  } catch {
    return new Response("lecture impossible", { status: 503 }); // 221 Pay renverra le message plus tard
  }
  const order = p.merchant_reference.split(".")[0];
  if (/^[0-9a-f-]{36}$/.test(order) && paidFor(p, order)) {
    await sql`select pay_mark_paid(${order}, ${methodOf(p.rail)}, ${REF_PREFIX + p.id}, ${Number(p.amount)})`;
  }
  return new Response("ok");
}
