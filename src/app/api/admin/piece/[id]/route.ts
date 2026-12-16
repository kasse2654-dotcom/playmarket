import { getMe } from "@/lib/auth";
import { sql } from "@/lib/db";

// Photo de la pièce d'identité d'un vendeur : visible par l'admin seulement.
export async function GET(_: Request, ctx: RouteContext<"/api/admin/piece/[id]">) {
  const me = await getMe();
  const { id } = await ctx.params;
  if (me?.role !== "admin" || !/^[0-9a-f-]{36}$/.test(id)) return new Response("Accès refusé", { status: 403 });
  const [u] = await sql`select id_doc, id_doc_type from users where id = ${id}`;
  if (!u?.id_doc) return new Response("Aucune pièce", { status: 404 });
  return new Response(new Uint8Array(u.id_doc as Buffer), {
    headers: { "Content-Type": String(u.id_doc_type ?? "image/jpeg"), "Cache-Control": "private, no-store" },
  });
}
