export type Listing = {
  id: string;
  seller_id: string;
  game: string;
  kind: "account" | "topup" | "service";
  title: string;
  description: string;
  level: string | null;
  highlights: string[];
  price: number;
  images: string[];
  status: string;
  created_at: string;
  seller?: { username: string; seller_status: string } | null;
};

export type Order = {
  id: string;
  number: number;
  listing_id: string;
  buyer_id: string;
  seller_id: string;
  amount: number;
  commission: number;
  status: string;
  payment_method: string | null;
  payment_ref: string | null;
  dispute_reason: string | null;
  created_at: string;
  paid_at: string | null;
  delivered_at: string | null;
  secured_at: string | null;
  guarantee_ends_at: string | null;
  closed_at: string | null;
  listing?: Pick<Listing, "id" | "title" | "game" | "images"> | null;
  buyer?: { username: string; phone: string | null } | null;
  seller?: { username: string; phone: string | null } | null;
};
