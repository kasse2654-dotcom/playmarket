import { sql } from "@/lib/db";
import { verifyWebhook } from "@/lib/wave";

// Wave appelle cette adresse quand un paiement est terminé.
export async function POST(req: Request) {
  const raw = await req.text();
  if (!verifyWebhook(raw, req.headers)) return new Response("signature invalide", { status: 401 });
  let ev: { type?: string; data?: { id?: string; client_reference?: string; amount?: string; currency?: string; payment_status?: string } };
  try {
    ev = JSON.parse(raw);
  } catch {
    return new Response("json invalide", { status: 400 });
  }
  const d = ev.data;
  if (ev.type === "checkout.session.completed" && d?.payment_status === "succeeded" && d.currency === "XOF" && d.client_reference && /^[0-9a-f-]{36}$/.test(d.client_reference)) {
    await sql`select wave_mark_paid(${d.client_reference}, ${d.id ?? ""}, ${Number(d.amount)})`;
  }
  return new Response("ok");
}
