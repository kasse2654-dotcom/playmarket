import type { Metadata } from "next";
import Link from "next/link";
import { ListingCard } from "@/components/listing-card";
import { GAMES, gameBySlug } from "@/lib/constants";
import { getListings } from "@/lib/data";

export const metadata: Metadata = { title: "Comptes à vendre" };

export default async function Page({ searchParams }: PageProps<"/comptes">) {
  const sp = await searchParams;
  const game = typeof sp.jeu === "string" && gameBySlug(sp.jeu) ? sp.jeu : undefined;
  const q = typeof sp.q === "string" ? sp.q.slice(0, 60) : undefined;
  const sort = typeof sp.tri === "string" ? sp.tri : undefined;
  const list = await getListings({ game, q, sort });
  const link = (j?: string) => {
    const p = new URLSearchParams();
    if (j) p.set("jeu", j);
    if (q) p.set("q", q);
    if (sort) p.set("tri", sort);
    const s = p.toString();
    return s ? `/comptes?${s}` : "/comptes";
  };
  const chip = (active: boolean) =>
    `inline-flex min-h-11 items-center rounded-full px-4 text-sm font-medium transition ${active ? "bg-gold text-plum" : "bg-plum-2 text-cream ring-1 ring-line hover:ring-gold/50"}`;
  return (
    <div className="wrap py-10">
      <h1 className="h-display text-4xl">{game ? `Comptes ${gameBySlug(game)?.name}` : "Tous les comptes"}</h1>
      <p className="mt-2 text-mute">Chaque achat est protégé : ton argent reste bloqué jusqu&apos;à la fin de la garantie.</p>

      <form className="mt-6 flex flex-col gap-3 sm:flex-row" action="/comptes">
        {game && <input type="hidden" name="jeu" value={game} />}
        <label htmlFor="q" className="sr-only">Rechercher</label>
        <input id="q" name="q" defaultValue={q} placeholder="Rechercher : skin, rang, équipe…" className="field sm:max-w-md" />
        <label htmlFor="tri" className="sr-only">Trier</label>
        <select id="tri" name="tri" defaultValue={sort ?? ""} className="field sm:w-52">
          <option value="">Plus récents</option>
          <option value="prix-asc">Prix croissant</option>
          <option value="prix-desc">Prix décroissant</option>
        </select>
        <button className="btn-gold">Rechercher</button>
      </form>

      <nav className="mt-5 flex flex-wrap gap-2" aria-label="Jeux">
        <Link href={link()} className={chip(!game)}>Tous</Link>
        {GAMES.map((g) => <Link key={g.slug} href={link(g.slug)} className={chip(game === g.slug)}>{g.name}</Link>)}
      </nav>

      <div className="mt-8">
        {list.length === 0 ? (
          <div className="card p-10 text-center">
            <p className="font-display text-xl font-bold">Aucune annonce pour l&apos;instant</p>
            <p className="mt-2 text-mute">Reviens bientôt, ou publie la tienne.</p>
            <Link href="/vendre" className="btn-gold mt-5">Vendre un compte</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {list.map((l) => <ListingCard key={l.id} l={l} />)}
          </div>
        )}
      </div>
    </div>
  );
}
