import "server-only";
import { sql } from "./db";
import type { Listing } from "./types";

const map = (r: Record<string, unknown>) =>
  ({ ...r, seller: { username: r.seller_username, seller_status: r.seller_status } }) as unknown as Listing;

export async function getListings(opts: { game?: string; q?: string; limit?: number; sort?: string } = {}) {
  if (!process.env.DATABASE_URL) return [];
  try {
    const game = opts.game ?? null;
    const q = opts.q ? `%${opts.q.replace(/[%_\\]/g, "")}%` : null;
    const order = opts.sort === "prix-asc" ? 1 : opts.sort === "prix-desc" ? 2 : 0;
    const rows = await sql`
      select l.*, u.username as seller_username, u.seller_status
      from listings l join users u on u.id = l.seller_id
      where l.status = 'active'
        and (${game}::text is null or l.game = ${game})
        and (${q}::text is null or l.title ilike ${q})
      order by
        case when ${order}::int = 1 then l.price end asc,
        case when ${order}::int = 2 then l.price end desc,
        l.created_at desc
      limit ${opts.limit ?? 48}`;
    return rows.map(map);
  } catch {
    return [];
  }
}

export async function getListing(id: string) {
  const rows = await sql`
    select l.*, u.username as seller_username, u.seller_status
    from listings l join users u on u.id = l.seller_id where l.id = ${id}`;
  return rows[0] ? map(rows[0]) : null;
}

export async function getSellerStats(sellerId: string) {
  const rows = await sql`
    select coalesce(round(avg(r.rating)::numeric, 1), 0)::float as rating, count(r.id)::int as reviews_count,
      (select count(*)::int from orders o where o.seller_id = ${sellerId} and o.status = 'completed') as sales_count
    from reviews r where r.seller_id = ${sellerId}`;
  return rows[0] as { rating: number; reviews_count: number; sales_count: number } | undefined;
}

export async function getOrdersFor(userId: string, role: "buyer" | "seller") {
  const rows = role === "buyer"
    ? await sql`select o.*, l.title, l.game from orders o join listings l on l.id = o.listing_id where o.buyer_id = ${userId} order by o.created_at desc`
    : await sql`select o.*, l.title, l.game from orders o join listings l on l.id = o.listing_id where o.seller_id = ${userId} order by o.created_at desc`;
  return rows.map((r) => ({ ...r, listing: { id: r.listing_id, title: r.title, game: r.game, images: [] } }));
}
