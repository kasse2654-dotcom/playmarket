import { getMe } from "@/lib/auth";
import { sql } from "@/lib/db";

// Photos de vérification d'un vendeur (pièce ou selfie) : admin seulement, chaque consultation est journalisée.
export async function GET(req: Request, ctx: RouteContext<"/api/admin/piece/[id]">) {
  const me = await getMe();
  const { id } = await ctx.params;
  if (me?.role !== "admin" || !/^[0-9a-f-]{36}$/.test(id)) return new Response("Accès refusé", { status: 403 });
  const selfie = new URL(req.url).searchParams.get("photo") === "selfie";
  const [u] = selfie
    ? await sql`select id_selfie as data, id_selfie_type as type from users where id = ${id}`
    : await sql`select id_doc as data, id_doc_type as type from users where id = ${id}`;
  if (!u?.data) return new Response("Aucune photo", { status: 404 });
  await sql`insert into admin_logs (admin_id, action, target_type, target_id)
    values (${me.id}, ${selfie ? "kyc.selfie_viewed" : "kyc.doc_viewed"}, 'vendeur', ${id})`;
  return new Response(new Uint8Array(u.data as Buffer), {
    headers: { "Content-Type": String(u.type ?? "image/jpeg"), "Cache-Control": "private, no-store" },
  });
}
