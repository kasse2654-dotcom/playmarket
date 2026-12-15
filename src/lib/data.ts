import "server-only";
import { createClient } from "./supabase/server";
import type { Listing } from "./types";

const LISTING_FIELDS = "id, seller_id, game, kind, title, description, level, highlights, price, images, status, created_at, seller:profiles!listings_seller_id_fkey(username, seller_status)";

export async function getListings(opts: { game?: string; q?: string; limit?: number; sort?: string } = {}) {
  try {
    const supabase = await createClient();
    let query = supabase.from("listings").select(LISTING_FIELDS).eq("status", "active");
    if (opts.game) query = query.eq("game", opts.game);
    if (opts.q) query = query.ilike("title", `%${opts.q.replace(/[%_]/g, "")}%`);
    if (opts.sort === "prix-asc") query = query.order("price", { ascending: true });
    else if (opts.sort === "prix-desc") query = query.order("price", { ascending: false });
    else query = query.order("created_at", { ascending: false });
    const { data } = await query.limit(opts.limit ?? 48);
    return (data ?? []) as unknown as Listing[];
  } catch {
    return [];
  }
}

export async function getListing(id: string) {
  const supabase = await createClient();
  const { data } = await supabase.from("listings").select(LISTING_FIELDS).eq("id", id).maybeSingle();
  return data as unknown as Listing | null;
}

export async function getSellerStats(sellerId: string) {
  const supabase = await createClient();
  const { data } = await supabase.from("seller_stats").select("rating, reviews_count, sales_count").eq("seller_id", sellerId).maybeSingle();
  return data as { rating: number; reviews_count: number; sales_count: number } | null;
}
