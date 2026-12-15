import type { Metadata } from "next";
import Link from "next/link";
import { adminListing, adminSeller } from "@/app/actions";
import { StatusBadge } from "@/components/status-badge";
import { requireAdmin } from "@/lib/auth";
import { fcfa, gameBySlug, isPast } from "@/lib/constants";
import { createClient } from "@/lib/supabase/server";
import type { Listing, Order } from "@/lib/types";

export const metadata: Metadata = { title: "Admin" };

type Seller = { id: string; username: string; phone: string | null; full_name: string | null; id_doc_path: string | null };

function Section({ title, count, children }: { title: string; count: number; children: React.ReactNode }) {
  return (
    <section className="card p-4 sm:p-6">
      <h2 className="mb-3 flex items-center gap-2 font-display text-xl font-bold">
        {title} <span className={`rounded-full px-2.5 text-sm ${count ? "bg-coral text-white" : "bg-white/10 text-mute"}`}>{count}</span>
      </h2>
      {count === 0 ? <p className="text-sm text-mute">Rien à faire.</p> : children}
    </section>
  );
}

function OrderLine({ o }: { o: Order }) {
  return (
    <Link href={`/commande/${o.id}`} className="flex flex-wrap items-center gap-3 rounded-xl px-3 py-2.5 hover:bg-white/5">
      <span className="font-display text-mute">#{o.number}</span>
      <span className="flex-1">{o.listing?.title}</span>
      <StatusBadge status={o.status} />
      <span className="font-display font-bold text-gold">{fcfa(o.amount)}</span>
    </Link>
  );
}

export default async function Page() {
  await requireAdmin();
  const supabase = await createClient();
  const sel = "*, listing:listings(id, title, game, images)";
  const [{ data: open }, { data: done }, { data: pending }, { data: sellers }] = await Promise.all([
    supabase.from("orders").select(sel).not("status", "in", "(completed,refunded,cancelled)").order("created_at"),
    supabase.from("orders").select("amount, commission, status").eq("status", "completed"),
    supabase.from("listings").select("id, title, game, price, images, seller:profiles!listings_seller_id_fkey(username, seller_status)").eq("status", "pending").order("created_at"),
    supabase.from("profiles").select("id, username, phone, full_name, id_doc_path").eq("seller_status", "pending"),
  ]);
  const orders = (open ?? []) as Order[];
  const toCheck = orders.filter((o) => o.status === "payment_sent" || o.status === "awaiting_payment");
  const toPay = orders.filter((o) => o.status === "secured" && isPast(o.guarantee_ends_at));
  const disputes = orders.filter((o) => o.status === "dispute");
  const running = orders.filter((o) => ["paid", "delivered"].includes(o.status) || (o.status === "secured" && !toPay.includes(o)));
  const blocked = orders.filter((o) => o.status !== "awaiting_payment").reduce((t, o) => t + o.amount, 0);
  const earned = (done ?? []).reduce((t, o) => t + o.commission, 0);

  const docs = await Promise.all(
    ((sellers ?? []) as Seller[]).map(async (s) => {
      if (!s.id_doc_path) return { ...s, url: null };
      const { data } = await supabase.storage.from("id-docs").createSignedUrl(s.id_doc_path, 600);
      return { ...s, url: data?.signedUrl ?? null };
    }),
  );

  return (
    <div className="wrap space-y-6 py-10">
      <h1 className="h-display text-4xl">Tableau admin</h1>
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="card p-5"><p className="text-sm text-mute">Argent bloqué (doit être sur ton compte)</p><p className="mt-1 font-display text-3xl font-bold text-gold">{fcfa(blocked)}</p></div>
        <div className="card p-5"><p className="text-sm text-mute">Commissions gagnées</p><p className="mt-1 font-display text-3xl font-bold text-mint">{fcfa(earned)}</p></div>
        <div className="card p-5"><p className="text-sm text-mute">Ventes terminées</p><p className="mt-1 font-display text-3xl font-bold">{done?.length ?? 0}</p></div>
      </div>

      <Section title="Paiements à vérifier" count={toCheck.length}>{toCheck.map((o) => <OrderLine key={o.id} o={o} />)}</Section>
      <Section title="Litiges" count={disputes.length}>{disputes.map((o) => <OrderLine key={o.id} o={o} />)}</Section>
      <Section title="Vendeurs à payer (garantie finie)" count={toPay.length}>{toPay.map((o) => <OrderLine key={o.id} o={o} />)}</Section>

      <Section title="Annonces à valider" count={pending?.length ?? 0}>
        <div className="space-y-2">
          {((pending ?? []) as unknown as Listing[]).map((l) => (
            <div key={l.id} className="flex flex-wrap items-center gap-3 rounded-xl bg-white/4 px-3 py-2.5">
              <span className="text-sm text-mute">{gameBySlug(l.game)?.name}</span>
              <Link href={`/annonce/${l.id}`} className="flex-1 hover:text-gold">{l.title}</Link>
              <span className="text-sm text-mute">{l.seller?.username} {l.seller?.seller_status === "verified" ? "✓" : "(non vérifié)"} · {l.images.length} photo(s)</span>
              <span className="font-display font-bold text-gold">{fcfa(l.price)}</span>
              <form action={adminListing} className="flex gap-2">
                <input type="hidden" name="id" value={l.id} />
                <button name="status" value="active" className="btn-gold btn-sm">Publier</button>
                <button name="status" value="rejected" className="btn-ghost btn-sm">Refuser</button>
              </form>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Vendeurs à vérifier" count={docs.length}>
        <div className="space-y-2">
          {docs.map((s) => (
            <div key={s.id} className="flex flex-wrap items-center gap-3 rounded-xl bg-white/4 px-3 py-2.5">
              <span className="flex-1"><b>{s.username}</b> · {s.full_name} · {s.phone}</span>
              {s.url && <a href={s.url} target="_blank" rel="noopener" className="text-sm text-gold hover:underline">Voir la pièce</a>}
              <form action={adminSeller} className="flex gap-2">
                <input type="hidden" name="id" value={s.id} />
                <button name="status" value="verified" className="btn-gold btn-sm">Vérifier</button>
                <button name="status" value="none" className="btn-ghost btn-sm">Refuser</button>
                <button name="status" value="banned" className="btn-coral btn-sm">Bannir</button>
              </form>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Commandes en cours" count={running.length}>{running.map((o) => <OrderLine key={o.id} o={o} />)}</Section>
    </div>
  );
}
