import type { Metadata } from "next";
import Link from "next/link";
import { signOut } from "@/app/actions";
import { StatusBadge } from "@/components/status-badge";
import { requireMe } from "@/lib/auth";
import { fcfa, gameBySlug } from "@/lib/constants";
import { createClient } from "@/lib/supabase/server";
import type { Listing, Order } from "@/lib/types";

export const metadata: Metadata = { title: "Mon espace" };

const LISTING_STATUS: Record<string, string> = {
  pending: "En vérification", active: "En ligne", reserved: "Réservée", sold: "Vendue", hidden: "Masquée", rejected: "Refusée",
};

function OrderRow({ o, role }: { o: Order; role: "achat" | "vente" }) {
  return (
    <Link href={`/commande/${o.id}`} className="flex flex-wrap items-center gap-3 rounded-xl px-4 py-3 hover:bg-white/5">
      <span className="font-display text-mute">#{o.number}</span>
      <span className="flex-1 font-medium">{o.listing?.title}</span>
      <StatusBadge status={o.status} />
      <span className="w-32 text-right font-display font-bold text-gold">
        {fcfa(role === "vente" ? o.amount - o.commission : o.amount)}
      </span>
    </Link>
  );
}

export default async function Page({ searchParams }: PageProps<"/mon-compte">) {
  const me = await requireMe();
  const { publie } = await searchParams;
  const supabase = await createClient();
  const sel = "*, listing:listings(id, title, game, images)";
  const [{ data: buys }, { data: sales }, { data: listings }] = await Promise.all([
    supabase.from("orders").select(sel).eq("buyer_id", me.id).order("created_at", { ascending: false }),
    supabase.from("orders").select(sel).eq("seller_id", me.id).order("created_at", { ascending: false }),
    supabase.from("listings").select("id, title, game, price, status").eq("seller_id", me.id).order("created_at", { ascending: false }),
  ]);
  const b = (buys ?? []) as Order[];
  const s = (sales ?? []) as Order[];
  const l = (listings ?? []) as Pick<Listing, "id" | "title" | "game" | "price" | "status">[];
  const earned = s.filter((o) => o.status === "completed").reduce((t, o) => t + o.amount - o.commission, 0);

  return (
    <div className="wrap py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="h-display text-4xl">Salut {me.username}</h1>
          <p className="mt-1 text-mute">
            {me.seller_status === "verified" ? <span className="text-mint">Vendeur vérifié</span> : me.seller_status === "pending" ? "Vérification en cours" : "Acheteur"}
            {me.phone && <> · {me.phone}</>}
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/vendre" className="btn-gold">Nouvelle annonce</Link>
          <form action={signOut}><button className="btn-ghost">Déconnexion</button></form>
        </div>
      </div>

      {publie && <p className="mt-6 rounded-xl bg-mint/15 px-4 py-3 text-mint">Annonce envoyée ! Elle sera en ligne après vérification par l&apos;équipe.</p>}

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {[["Achats", b.length], ["Ventes terminées", s.filter((o) => o.status === "completed").length], ["Gagné", fcfa(earned)]].map(([k, v]) => (
          <div key={k} className="card p-5"><p className="text-sm text-mute">{k}</p><p className="mt-1 font-display text-3xl font-bold">{v}</p></div>
        ))}
      </div>

      <section className="card mt-8 p-4 sm:p-6">
        <h2 className="mb-2 font-display text-xl font-bold">Mes achats</h2>
        {b.length ? b.map((o) => <OrderRow key={o.id} o={o} role="achat" />) : <p className="px-4 py-3 text-mute">Aucun achat. <Link href="/comptes" className="text-gold hover:underline">Voir les comptes</Link></p>}
      </section>

      <section className="card mt-6 p-4 sm:p-6">
        <h2 className="mb-2 font-display text-xl font-bold">Mes ventes</h2>
        {s.length ? s.map((o) => <OrderRow key={o.id} o={o} role="vente" />) : <p className="px-4 py-3 text-mute">Aucune vente pour l&apos;instant.</p>}
      </section>

      <section className="card mt-6 p-4 sm:p-6">
        <h2 className="mb-2 font-display text-xl font-bold">Mes annonces</h2>
        {l.length ? l.map((x) => (
          <Link key={x.id} href={`/annonce/${x.id}`} className="flex flex-wrap items-center gap-3 rounded-xl px-4 py-3 hover:bg-white/5">
            <span className="text-sm text-mute">{gameBySlug(x.game)?.name}</span>
            <span className="flex-1 font-medium">{x.title}</span>
            <span className="rounded-full bg-white/8 px-3 py-1 text-xs">{LISTING_STATUS[x.status] ?? x.status}</span>
            <span className="w-32 text-right font-display font-bold text-gold">{fcfa(x.price)}</span>
          </Link>
        )) : <p className="px-4 py-3 text-mute">Aucune annonce. <Link href="/vendre" className="text-gold hover:underline">Publier</Link></p>}
      </section>
    </div>
  );
}
