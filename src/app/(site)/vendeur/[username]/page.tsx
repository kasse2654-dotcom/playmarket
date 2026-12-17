import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ListingCard } from "@/components/listing-card";
import { sql } from "@/lib/db";
import { getSellerStats } from "@/lib/data";
import type { Listing } from "@/lib/types";

async function getSeller(username: string) {
  const rows = await sql`select id, username, seller_status, created_at from users where lower(username) = lower(${username}) and seller_status <> 'none'`;
  return rows[0] as { id: string; username: string; seller_status: string; created_at: string } | undefined;
}

export async function generateMetadata({ params }: PageProps<"/vendeur/[username]">): Promise<Metadata> {
  const { username } = await params;
  return { title: `${decodeURIComponent(username)} · Vendeur` };
}

const month = (d: string) => new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric" }).format(new Date(d));
const day = (d: string) => new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", year: "numeric" }).format(new Date(d));

function Stars({ n }: { n: number }) {
  return (
    <span className="inline-flex gap-0.5" aria-label={`${n} sur 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <svg key={i} width="14" height="14" viewBox="0 0 24 24" aria-hidden="true" className={i <= Math.round(n) ? "text-brand-3" : "text-white/15"}>
          <path fill="currentColor" d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8 6.6 19.7l1.1-6.1L3.2 9.4l6.1-.8z" />
        </svg>
      ))}
    </span>
  );
}

export default async function Page({ params }: PageProps<"/vendeur/[username]">) {
  const { username } = await params;
  const s = await getSeller(decodeURIComponent(username));
  if (!s || s.seller_status === "banned") notFound();
  const [stats, reviews, listings] = await Promise.all([
    getSellerStats(s.id),
    sql`select r.rating, r.comment, r.created_at, u.username from reviews r join users u on u.id = r.buyer_id where r.seller_id = ${s.id} order by r.created_at desc limit 30`,
    sql`select l.*, ${s.username}::text as seller_username, ${s.seller_status}::text as seller_status from listings l where l.seller_id = ${s.id} and l.status = 'active' order by l.created_at desc limit 24`,
  ]);
  const offers = listings.map((r) => ({ ...r, seller: { username: s.username, seller_status: s.seller_status } }) as unknown as Listing);
  const verified = s.seller_status === "verified";

  return (
    <div className="wrap py-10 sm:py-14">
      <section className="glass-strong flex flex-col gap-6 rounded-[28px] p-6 sm:flex-row sm:items-center sm:p-8">
        <span className="grid size-20 shrink-0 place-items-center rounded-full bg-[radial-gradient(120%_120%_at_0%_0%,#a855f7,#4c1d95)] text-3xl font-semibold text-white ring-1 ring-white/20 ring-inset">
          {s.username.slice(0, 1).toUpperCase()}
        </span>
        <div className="min-w-0 flex-1">
          <h1 className="h-display text-3xl sm:text-4xl">{s.username}</h1>
          <p className="mt-1 text-sm text-mute">Membre depuis {month(s.created_at)}</p>
          <p className={`mt-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm ring-1 ring-inset ${verified ? "bg-mint/12 text-mint ring-mint/30" : "bg-white/6 text-mute ring-white/12"}`}>
            {verified ? "Identité vérifiée par PlayMarket" : "Vérification d'identité en cours"}
          </p>
        </div>
        <dl className="grid grid-cols-3 gap-3 text-center sm:w-80">
          <div className="rounded-2xl bg-white/5 p-3 ring-1 ring-white/10 ring-inset"><dt className="text-xs text-mute">Note</dt><dd className="mt-1 text-xl font-semibold tabular-nums">{stats && stats.reviews_count > 0 ? stats.rating.toLocaleString("fr-FR") : "—"}</dd></div>
          <div className="rounded-2xl bg-white/5 p-3 ring-1 ring-white/10 ring-inset"><dt className="text-xs text-mute">Avis</dt><dd className="mt-1 text-xl font-semibold tabular-nums">{stats?.reviews_count ?? 0}</dd></div>
          <div className="rounded-2xl bg-white/5 p-3 ring-1 ring-white/10 ring-inset"><dt className="text-xs text-mute">Ventes</dt><dd className="mt-1 text-xl font-semibold tabular-nums">{stats?.sales_count ?? 0}</dd></div>
        </dl>
      </section>

      <section className="mt-12" aria-labelledby="offres">
        <h2 id="offres" className="text-2xl font-semibold tracking-[-0.03em]">Ses offres</h2>
        {offers.length === 0 ? (
          <p className="mt-4 text-mute">Aucune offre en ligne pour le moment.</p>
        ) : (
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{offers.map((l) => <ListingCard key={l.id} l={l} />)}</div>
        )}
      </section>

      <section className="mt-12" aria-labelledby="avis">
        <h2 id="avis" className="text-2xl font-semibold tracking-[-0.03em]">Avis des acheteurs</h2>
        <p className="mt-1 text-sm text-mute">Seul un acheteur dont la commande est terminée peut laisser un avis.</p>
        {reviews.length === 0 ? (
          <p className="mt-4 text-mute">Pas encore d&apos;avis.</p>
        ) : (
          <ul className="mt-5 grid gap-3 md:grid-cols-2">
            {reviews.map((r, i) => (
              <li key={i} className="card p-5">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-semibold">{String(r.username)}</span>
                  <Stars n={Number(r.rating)} />
                </div>
                {r.comment ? <p className="mt-2 text-sm text-fg/85">{String(r.comment)}</p> : null}
                <p className="mt-2 text-xs text-mute">{day(String(r.created_at))}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
