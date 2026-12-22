import Image from "next/image";
import Link from "next/link";
import { Fragment, Suspense } from "react";
import { CategoryArt } from "@/components/category-art";
import { GlassCard } from "@/components/glass-card";
import { HeroDeck } from "@/components/hero-deck";
import { HeroMedia } from "@/components/hero-media";
import { HeroSearch } from "@/components/hero-search";
import { GameStage } from "@/components/game-stage";
import { ListingCard } from "@/components/listing-card";
import { MotionScope } from "@/components/motion-scope";
import { MotionToggle } from "@/components/motion-toggle";
import { Parallax } from "@/components/parallax";
import { Reveal } from "@/components/reveal";
import { CATEGORIES, GAMES, PAYMENTS_OPEN } from "@/lib/constants";
import { getListings } from "@/lib/data";

const TITLE = "Les services gaming, entre joueurs de confiance.";

// Mosaïque : coaching en grand, e-sport en large, les autres en tuiles.
const BENTO: Record<string, string> = {
  coaching: "lg:col-span-2 lg:row-span-2",
  esport: "lg:col-span-2",
  design: "",
  contenu: "",
  produits: "lg:col-span-2",
  autres: "lg:col-span-2",
};

const STEPS = [
  { t: "Trouve une offre", d: "Cherche par catégorie ou par jeu, compare les boutiques et les avis." },
  { t: "Échange avec le vendeur", d: "Pose tes questions dans la messagerie. Les échanges servent de preuve." },
  { t: "Commande", d: PAYMENTS_OPEN ? "Paie par un moyen agréé. Frais et commission affichés avant." : "Ouverture prochaine, avec un prestataire de paiement agréé." },
  { t: "Confirme et note", d: "Confirme la livraison ou signale un problème, puis laisse ton avis." },
];

const TRUST = [
  { t: "Identité vérifiée", d: "Un vendeur publie seulement après le contrôle de sa pièce d'identité et d'un selfie par l'équipe PlayMarket.", icon: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z M8.5 12l2.5 2.5 4.5-5" },
  { t: "Offres contrôlées", d: "Chaque offre est contrôlée avant publication. Ce qu'un éditeur de jeu ou la loi interdit n'est pas publié.", icon: "M9 11l3 3 8-8 M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9" },
  { t: "Avis authentiques", d: "Seul un acheteur qui a vraiment commandé peut noter le vendeur.", icon: "M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" },
  { t: "Zéro mot de passe", d: "PlayMarket ne te demandera jamais tes identifiants de jeu ni tes codes.", icon: "M5 11h14v10H5z M8 11V7a4 4 0 0 1 8 0v4 M3 3l18 18" },
];

async function Latest() {
  const list = await getListings({ limit: 8 });
  if (list.length === 0)
    return (
      <GlassCard className="glass grid place-items-center gap-3 overflow-hidden rounded-2xl px-6 py-16 text-center">
        <p className="text-2xl font-semibold tracking-[-0.03em]">Les premières boutiques ouvrent</p>
        <p className="max-w-md text-mute">Coach, graphiste, monteur, organisateur de tournois ? Publie ta première offre et deviens vendeur fondateur.</p>
        <Link href="/vendre" className="btn-brand mt-3">Créer ma boutique</Link>
      </GlassCard>
    );
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {list.map((l) => <ListingCard key={l.id} l={l} />)}
    </div>
  );
}

export default function Home() {
  return (
    <>
      <MotionScope />
      {/* HERO */}
      <section className="relative -mt-16 flex min-h-[100svh] items-center overflow-hidden pb-14 pt-28 sm:pb-20">
        <Parallax speed={0.35} scale={0.08} className="absolute inset-0">
          <HeroMedia />
        </Parallax>
        <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-ink via-ink/80 to-transparent" />
        <div className="wrap relative grid items-center gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,.9fr)]">
          <div className="hero-in">
            <p className="mb-5 text-sm font-medium text-white/80">The Gaming Marketplace You Can Trust</p>
            <h1 className="h-display max-w-3xl text-[clamp(38px,5.6vw,80px)] text-white">
              <span className="words">
                {TITLE.split(" ").map((w, i) => (
                  <Fragment key={i}><span><span style={{ "--i": i } as React.CSSProperties}>{w}</span></span>{" "}</Fragment>
                ))}
              </span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/80">
              Coaching, design, montage, tournois, accessoires. Des vendeurs à l&apos;identité vérifiée et des avis liés à de vraies commandes.
            </p>
            <div className="mt-9 max-w-2xl">
              <HeroSearch />
              <p className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-white/75">
                <Link href="/vendre" className="font-medium text-white underline decoration-white/40 underline-offset-4 hover:decoration-white">Devenir vendeur</Link>
                {!PAYMENTS_OPEN && <span>Les achats ouvrent bientôt avec un paiement agréé</span>}
                <MotionToggle onlyOff className="font-medium text-white underline decoration-white/40 underline-offset-4 hover:decoration-white" />
              </p>
            </div>
          </div>
          <HeroDeck />
        </div>
      </section>

      {/* BANDEAU DES JEUX */}
      <div aria-hidden="true" className="marquee-wrap overflow-hidden border-y border-line bg-panel py-5">
        <div className="marquee">
          {[0, 1].map((k) => (
            <span key={k} className="band-item">
              {[...GAMES, ...GAMES].map((g, i) => (
                <span key={i} className="band-item text-3xl font-extrabold tracking-[-0.02em] [font-stretch:125%] sm:text-5xl">
                  <span className="size-3 rotate-45 sm:size-4" style={{ background: g.color }} />
                  <span className={i % 2 ? "text-transparent [-webkit-text-stroke:1px_#ffffff80]" : ""}>{g.name}</span>
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>

      {/* JEUX */}
      <section className="wrap mt-20" aria-labelledby="jeux">
        <Reveal className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <h2 id="jeux" className="h-display silver text-4xl sm:text-6xl">Choisis ton jeu.</h2>
          <Link href="/comptes" className="btn-ghost">Toutes les offres</Link>
        </Reveal>
        <GameStage className="-mx-5 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pb-6 pt-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 lg:grid-cols-5">
          {GAMES.map((g, i) => (
            <li key={g.slug} className="w-[78%] shrink-0 snap-start sm:w-auto">
              <GlassCard tilt={6} className="group relative block overflow-hidden rounded-2xl ring-1 ring-white/12 ring-inset">
                <Link href={`/comptes?jeu=${g.slug}`} className="relative block aspect-[3/4] focus-visible:outline-3 focus-visible:outline-brand-3">
                  <Image
                    src={g.image}
                    alt=""
                    fill
                    sizes="(max-width:640px) 78vw, (max-width:1024px) 32vw, 240px"
                    className="object-cover transition duration-700 ease-out group-hover:scale-110"
                    priority={i < 2}
                  />
                  <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-night via-night/60 to-transparent" />
                  <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1.5" style={{ background: g.color }} />
                  <span className="absolute inset-x-0 bottom-0 flex flex-col gap-1 p-5">
                    <span className="text-sm text-white/70">{g.genre}</span>
                    <span className="text-2xl font-extrabold tracking-[-0.03em] text-white [font-stretch:115%] xl:text-[26px]">{g.name}</span>
                    <span className="mt-3 inline-flex w-fit items-center gap-2 rounded-md bg-white/12 px-3.5 py-2 text-sm font-semibold text-white transition group-hover:bg-brand">
                      Voir les offres
                    </span>
                  </span>
                </Link>
              </GlassCard>
            </li>
          ))}
        </GameStage>
        <p className="mt-4 text-xs text-mute">Illustrations originales créées pour PlayMarket. Free Fire, eFootball, EA SPORTS FC Mobile, Call of Duty Mobile et PUBG Mobile sont des marques de leurs éditeurs respectifs.</p>
      </section>

      {/* CATÉGORIES */}
      <section className="wrap relative mt-28" aria-labelledby="categories">
        <Reveal className="mb-12 grid gap-4 lg:grid-cols-2 lg:items-end">
          <h2 id="categories" className="h-display silver text-4xl sm:text-6xl">Tout l&apos;univers gaming, au même endroit.</h2>
          <p className="max-w-md text-lg text-mute lg:justify-self-end">Six familles d&apos;offres, chacune contrôlée avant publication.</p>
        </Reveal>
        <Reveal as="ul" className="grid grid-cols-2 gap-3 sm:gap-4 lg:auto-rows-[230px] lg:grid-cols-4">
          {CATEGORIES.map((c, i) => {
            const big = i === 0;
            const small = !big && !BENTO[c.slug];
            return (
              <GlassCard
                as="li"
                tilt={big ? 4 : 7}
                key={c.slug}
                data-scene=""
                className={`glass group flex ${big ? "col-span-2 min-h-[370px] sm:min-h-[400px]" : "min-h-[170px] sm:min-h-[230px]"} flex-col overflow-hidden rounded-2xl p-5  sm:p-7 ${BENTO[c.slug]}`}
                style={big ? { background: "repeating-linear-gradient(135deg,#ffffff0f 0 2px,transparent 2px 14px), linear-gradient(150deg,#7c3aed,#3b1585 75%)", boxShadow: "inset 0 0 0 1px #ffffff33" } : undefined}
              >
                <div className={`pointer-events-none absolute ${big ? "" : "hidden sm:block"} transition duration-700 group-hover:scale-[1.06] ${
                  big ? "inset-x-6 bottom-6 top-[54%] text-white/70 sm:inset-x-8 sm:top-[42%]" : small ? "right-5 top-5 size-16 text-brand-3/45" : "-right-2 bottom-3 h-[62%] w-[56%] text-brand-3/60"
                }`}>
                  <CategoryArt slug={c.slug} />
                </div>
                <span className="relative grid size-11 place-items-center rounded-2xl bg-white/10 ring-1 ring-white/20 ring-inset">
                  <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={c.icon} /></svg>
                </span>
                <h3 className={`relative mt-4 font-semibold tracking-[-0.03em] sm:mt-5 ${big ? "text-3xl sm:text-4xl" : "text-lg sm:text-xl"}`}>{c.name}</h3>
                <p className={`relative mt-2 text-sm leading-relaxed text-mute ${big || small ? "max-w-sm" : "lg:max-w-[50%]"} ${big ? "text-white/75" : ""}`}>{c.d}</p>
              </GlassCard>
            );
          })}
        </Reveal>
      </section>

      {/* OFFRES */}
      <section className="wrap mt-28">
        <Reveal className="mb-8 flex items-end justify-between gap-4">
          <h2 className="h-display silver text-3xl sm:text-5xl">Dernières offres</h2>
          <Link href="/comptes" className="btn-ghost btn-sm shrink-0">Toutes les offres</Link>
        </Reveal>
        <Suspense fallback={<div className="glass h-72 animate-pulse rounded-2xl" />}>
          <Latest />
        </Suspense>
      </section>

      {/* CONFIANCE */}
      <section className="wrap relative mt-28">
        <GlassCard className="glass-strong overflow-hidden rounded-2xl p-6 sm:p-12">
          <Reveal className="grid gap-12 lg:grid-cols-[minmax(0,.85fr)_minmax(0,1.15fr)]">
            <div>
              <h2 className="h-display silver text-4xl sm:text-5xl">Ce qu&apos;on contrôle, on te le dit.</h2>
              <p className="mt-5 max-w-md text-lg text-mute">Pas de fausses promesses. Voici exactement ce que PlayMarket vérifie, pour que tu saches à qui tu as affaire.</p>
            </div>
            <ul data-scene="" className="grid gap-x-8 gap-y-9 sm:grid-cols-2">
              {TRUST.map((x, i) => (
                <li key={x.t}>
                  <svg viewBox="0 0 24 24" className="size-6 text-brand-3" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path className="draw" pathLength={1} style={{ "--d": i * 120 } as React.CSSProperties} d={x.icon} /></svg>
                  <h3 className="mt-4 text-lg font-semibold tracking-[-0.02em]">{x.t}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-mute">{x.d}</p>
                </li>
              ))}
            </ul>
          </Reveal>
        </GlassCard>
      </section>

      {/* COMMENT ÇA MARCHE */}
      <section id="comment" className="wrap relative mt-28">
        <Reveal>
          <h2 className="h-display silver max-w-2xl text-4xl sm:text-5xl">Comment ça marche</h2>
        </Reveal>
        <ol data-progress="" className="mt-12 grid gap-4 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <li key={s.t} className="step relative pl-14 lg:pl-0 lg:pt-14" style={{ "--i": i } as React.CSSProperties}>
              {i < STEPS.length - 1 && (
                <span aria-hidden="true" className="absolute -bottom-4 left-[17px] top-9 w-0.5 bg-white/12 lg:-right-4 lg:bottom-auto lg:left-9 lg:top-[17px] lg:h-0.5 lg:w-auto">
                  <span className="step-fill block size-full bg-brand-2" />
                </span>
              )}
              <span className="step-node absolute left-0 top-0 grid size-9 place-items-center rounded-md text-sm font-bold">{i + 1}</span>
              <GlassCard tilt={6} className="glass h-full rounded-2xl p-6">
                <h3 className="text-lg font-semibold tracking-[-0.02em]">{s.t}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-mute">{s.d}</p>
              </GlassCard>
            </li>
          ))}
        </ol>
      </section>

      {/* VENDEURS */}
      <section className="wrap mt-28">
        <GlassCard className="relative overflow-hidden rounded-2xl px-6 py-16 ring-1 ring-white/12 ring-inset sm:px-12 sm:py-24">
          <div data-progress="" className="absolute inset-0">
            <Image src="/hero-gamers.jpg" alt="" fill sizes="100vw" className="zoom object-cover object-[60%_50%]" />
          </div>
          <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/60 to-black/10" />
          <Reveal className="relative">
            <h2 className="h-display silver max-w-2xl text-4xl sm:text-6xl">Ouvre ta boutique gaming.</h2>
            <p className="mt-5 max-w-xl text-lg text-white/80">Crée ta boutique, fais vérifier ton identité et publie tes offres gratuitement. La commission sera affichée avant l&apos;ouverture des paiements.</p>
            <div><Link href="/vendre" className="btn-brand mt-9 min-h-14 px-9 text-base">Créer ma boutique</Link></div>
          </Reveal>
        </GlassCard>
      </section>
    </>
  );
}
