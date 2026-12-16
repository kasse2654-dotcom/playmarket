import { NextResponse } from "next/server";
import { getMe } from "@/lib/auth";
import { sql } from "@/lib/db";

async function access(id: string) {
  const me = await getMe();
  if (!me || !/^[0-9a-f-]{36}$/.test(id)) return null;
  const [o] = await sql`select buyer_id, seller_id, status from orders where id = ${id}`;
  if (!o) return null;
  if (o.buyer_id !== me.id && o.seller_id !== me.id && me.role !== "admin") return null;
  return { me, status: String(o.status) };
}

// Messages du chat depuis un identifiant (lecture régulière toutes les quelques secondes)
export async function GET(req: Request, ctx: RouteContext<"/api/commande/[id]/messages">) {
  const { id } = await ctx.params;
  const a = await access(id);
  if (!a) return NextResponse.json({ error: "Accès refusé" }, { status: 403 });
  const after = Number(new URL(req.url).searchParams.get("apres") ?? 0) || 0;
  const rows = await sql`select id::int, sender_id, body, created_at
    from messages where order_id = ${id} and id > ${after} order by id limit 200`;
  return NextResponse.json({ messages: rows, status: a.status });
}

export async function POST(req: Request, ctx: RouteContext<"/api/commande/[id]/messages">) {
  const { id } = await ctx.params;
  const a = await access(id);
  if (!a) return NextResponse.json({ error: "Accès refusé" }, { status: 403 });
  if (["completed", "refunded", "cancelled"].includes(a.status)) return NextResponse.json({ error: "Commande fermée" }, { status: 400 });
  const { body } = (await req.json().catch(() => ({}))) as { body?: string };
  const text = String(body ?? "").trim().slice(0, 2000);
  if (!text) return NextResponse.json({ error: "Message vide" }, { status: 400 });
  const [m] = await sql`insert into messages (order_id, sender_id, body) values (${id}, ${a.me.id}, ${text})
    returning id::int, sender_id, body, created_at`;
  return NextResponse.json({ message: m });
}
