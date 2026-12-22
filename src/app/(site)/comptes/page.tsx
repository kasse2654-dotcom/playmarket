import Image from "next/image";
import type { Metadata } from "next";
import Link from "next/link";
import { ListingCard } from "@/components/listing-card";
import { GAMES, gameBySlug } from "@/lib/constants";
import { getListings } from "@/lib/data";

export const metadata: Metadata = { title: "Offres" };

export default async function Page({ searchParams }: PageProps<"/comptes">) {
  const sp = await searchParams;
  const game = typeof sp.jeu === "string" && gameBySlug(sp.jeu) ? sp.jeu : undefined;
  const q = typeof sp.q === "string" ? sp.q.slice(0, 60) : undefined;
  const sort = typeof sp.tri === "string" ? sp.tri : undefined;
  const gm = game ? gameBySlug(game) : undefined;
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
    `inline-flex min-h-11 items-center rounded-full px-4 text-sm font-medium transition ${active ? "bg-brand text-white" : "bg-white/6 text-fg ring-1 ring-white/12 ring-inset backdrop-blur hover:bg-white/12"}`;
  return (
    <div className="wrap py-10">
      {gm ? (
        <div className="relative overflow-hidden rounded-2xl ring-1 ring-white/12 ring-inset">
          <Image src={gm.image} alt="" fill priority sizes="100vw" className="object-cover object-[70%_40%]" />
          <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-night via-night/70 to-transparent" />
          <div className="relative px-6 py-14 sm:px-10 sm:py-20">
            <p className="text-sm text-white/70">{gm.genre}</p>
            <h1 className="h-display mt-1 text-4xl text-white sm:text-6xl">Offres {gm.name}</h1>
            <p className="mt-3 max-w-md text-white/75">Des offres publiées par des vendeurs vérifiés et contrôlées automatiquement.</p>
          </div>
        </div>
      ) : (
        <>
          <h1 className="h-display text-4xl">Toutes les offres</h1>
          <p className="mt-2 text-mute">Des offres publiées par des vendeurs vérifiés et contrôlées automatiquement.</p>
        </>
      )}

      <form className="mt-6 flex flex-col gap-3 sm:flex-row" action="/comptes">
        {game && <input type="hidden" name="jeu" value={game} />}
        <label htmlFor="q" className="sr-only">Rechercher</label>
        <input id="q" name="q" defaultValue={q} placeholder="Rechercher : coaching, logo, montage…" className="field sm:max-w-md" />
        <label htmlFor="tri" className="sr-only">Trier</label>
        <select id="tri" name="tri" defaultValue={sort ?? ""} className="field sm:w-52">
          <option value="">Plus récents</option>
          <option value="prix-asc">Prix croissant</option>
          <option value="prix-desc">Prix décroissant</option>
        </select>
        <button className="btn-brand">Rechercher</button>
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
            <Link href="/vendre" className="btn-brand mt-5">Publier une offre</Link>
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
