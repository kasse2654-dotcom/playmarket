import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { CategoryArt } from "@/components/category-art";
import { GlassCard } from "@/components/glass-card";
import { HeroArt } from "@/components/hero-art";
import { HeroSearch } from "@/components/hero-search";
import { ListingCard } from "@/components/listing-card";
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
  { t: "Identité vérifiée", d: "Un vendeur publie seulement après la vérification de son identité par un prestataire spécialisé.", icon: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z M8.5 12l2.5 2.5 4.5-5" },
  { t: "Offres contrôlées", d: "Chaque offre est relue. Ce qu'un éditeur de jeu ou la loi interdit n'est pas publié.", icon: "M9 11l3 3 8-8 M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9" },
  { t: "Avis authentiques", d: "Seul un acheteur qui a vraiment commandé peut noter le vendeur.", icon: "M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" },
  { t: "Zéro mot de passe", d: "PlayMarket ne te demandera jamais tes identifiants de jeu ni tes codes.", icon: "M5 11h14v10H5z M8 11V7a4 4 0 0 1 8 0v4 M3 3l18 18" },
];

async function Latest() {
  const list = await getListings({ limit: 8 });
  if (list.length === 0)
    return (
      <GlassCard className="glass grid place-items-center gap-3 overflow-hidden rounded-[32px] px-6 py-16 text-center">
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
      {/* HERO */}
      <section className="relative pt-16 sm:pt-24">
        <div className="wrap hero-in text-center">
          <p className="mx-auto mb-7 w-fit text-sm text-brand-3">The Gaming Marketplace You Can Trust</p>
          <h1 className="h-display words mx-auto max-w-5xl text-[clamp(40px,7.4vw,96px)]" aria-label={TITLE}>
            {TITLE.split(" ").map((w, i) => (
              <span key={i} className="silver" style={{ ["--i" as string]: i }} aria-hidden="true">{w}&nbsp;</span>
            ))}
          </h1>
          <p className="mx-auto mt-7 max-w-2xl text-lg leading-relaxed text-mute sm:text-xl">
            Coaching, design, montage, tournois, accessoires. Des vendeurs vérifiés, une messagerie intégrée et des avis liés à de vraies commandes.
          </p>
          <div className="mt-10">
            <HeroSearch />
            <p className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-mute">
              <Link href="/vendre" className="text-fg underline decoration-white/25 underline-offset-4 hover:decoration-white">Devenir vendeur</Link>
              {!PAYMENTS_OPEN && <span>Les achats ouvrent bientôt avec un paiement agréé</span>}
            </p>
          </div>
        </div>
        <div className="wrap mt-16 sm:mt-20">
          <HeroArt />
        </div>
      </section>

      {/* JEUX */}
      <section className="wrap mt-24" aria-labelledby="jeux">
        <Reveal className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <h2 id="jeux" className="h-display silver text-4xl sm:text-6xl">Choisis ton jeu.</h2>
          <Link href="/comptes" className="btn-ghost">Toutes les offres</Link>
        </Reveal>
        <ul className="-mx-5 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-4">
          {GAMES.map((g, i) => (
            <li key={g.slug} className="w-[78%] shrink-0 snap-start sm:w-auto">
              <GlassCard tilt={6} className="group relative block overflow-hidden rounded-3xl ring-1 ring-white/12 ring-inset">
                <Link href={`/comptes?jeu=${g.slug}`} className="relative block aspect-[3/4] focus-visible:outline-3 focus-visible:outline-brand-3">
                  <Image
                    src={g.image}
                    alt=""
                    fill
                    sizes="(max-width:640px) 78vw, (max-width:1024px) 45vw, 300px"
                    className="object-cover transition duration-700 ease-out group-hover:scale-110"
                    priority={i < 2}
                  />
                  <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-night via-night/30 to-transparent" />
                  <span className="absolute inset-x-0 bottom-0 flex flex-col gap-1 p-5">
                    <span className="text-sm text-white/70">{g.genre}</span>
                    <span className="text-3xl font-semibold tracking-[-0.04em] text-white">{g.name}</span>
                    <span className="mt-3 inline-flex w-fit items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-medium text-white ring-1 ring-white/20 ring-inset backdrop-blur-md transition group-hover:bg-brand">
                      Voir les offres
                    </span>
                  </span>
                </Link>
              </GlassCard>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-xs text-mute">Illustrations originales créées pour PlayMarket. Free Fire, eFootball, Call of Duty Mobile et PUBG Mobile sont des marques de leurs éditeurs respectifs.</p>
      </section>

      {/* CATÉGORIES */}
      <section className="wrap relative mt-28" aria-labelledby="categories">
        <div aria-hidden="true" className="pointer-events-none absolute -z-10 -left-60 top-40 size-[620px] rounded-full bg-[radial-gradient(closest-side,#7c3aed66,transparent)] blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute -z-10 -right-72 bottom-0 size-[620px] rounded-full bg-[radial-gradient(closest-side,#c026d340,transparent)] blur-3xl" />
        <Reveal className="mb-12 grid gap-4 lg:grid-cols-2 lg:items-end">
          <h2 id="categories" className="h-display silver text-4xl sm:text-6xl">Tout l&apos;univers gaming, au même endroit.</h2>
          <p className="max-w-md text-lg text-mute lg:justify-self-end">Six familles d&apos;offres, chacune relue par la modération avant publication.</p>
        </Reveal>
        <Reveal as="ul" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:auto-rows-[230px] lg:grid-cols-4">
          {CATEGORIES.map((c, i) => {
            const big = i === 0;
            const small = !big && !BENTO[c.slug];
            return (
              <GlassCard
                as="li"
                tilt={big ? 4 : 7}
                key={c.slug}
                className={`glass group flex ${big ? "min-h-[400px]" : "min-h-[230px]"} flex-col overflow-hidden rounded-[28px] p-7 ${BENTO[c.slug]} ${big ? "bg-[radial-gradient(120%_100%_at_0%_0%,#8b5cf699,#7c3aed33_50%,transparent)]" : ""}`}
              >
                <div className={`pointer-events-none absolute transition duration-700 group-hover:scale-[1.06] ${
                  big ? "inset-x-6 bottom-6 top-[48%] text-white/70 sm:inset-x-8 sm:top-[42%]" : small ? "right-5 top-5 size-16 text-brand-3/45" : "-right-2 bottom-3 h-[62%] w-[56%] text-brand-3/60"
                }`}>
                  <CategoryArt slug={c.slug} />
                </div>
                <span className="relative grid size-11 place-items-center rounded-2xl bg-white/10 ring-1 ring-white/20 ring-inset">
                  <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={c.icon} /></svg>
                </span>
                <h3 className={`relative mt-5 font-semibold tracking-[-0.03em] ${big ? "text-3xl sm:text-4xl" : "text-xl"}`}>{c.name}</h3>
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
          <Link href="/comptes" className="shrink-0 text-sm text-mute hover:text-fg">Tout voir</Link>
        </Reveal>
        <Suspense fallback={<div className="glass h-72 animate-pulse rounded-[32px]" />}>
          <Latest />
        </Suspense>
      </section>

      {/* CONFIANCE */}
      <section className="wrap relative mt-28">
        <div aria-hidden="true" className="pointer-events-none absolute -z-10 -right-40 -top-20 size-[620px] rounded-full bg-[radial-gradient(closest-side,#2563eb55,transparent)] blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute -z-10 -left-56 top-1/2 size-[620px] rounded-full bg-[radial-gradient(closest-side,#7c3aed55,transparent)] blur-3xl" />
        <GlassCard className="glass-strong overflow-hidden rounded-[36px] p-6 sm:p-12">
          <Reveal className="grid gap-12 lg:grid-cols-[minmax(0,.85fr)_minmax(0,1.15fr)]">
            <div>
              <h2 className="h-display silver text-4xl sm:text-5xl">Ce qu&apos;on contrôle, on te le dit.</h2>
              <p className="mt-5 max-w-md text-lg text-mute">Pas de fausses promesses. Voici exactement ce que PlayMarket vérifie, pour que tu saches à qui tu as affaire.</p>
            </div>
            <ul className="grid gap-x-8 gap-y-9 sm:grid-cols-2">
              {TRUST.map((x) => (
                <li key={x.t}>
                  <svg viewBox="0 0 24 24" className="size-6 text-brand-3" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={x.icon} /></svg>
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
        <div aria-hidden="true" className="pointer-events-none absolute -z-10 left-1/3 -top-20 size-[620px] rounded-full bg-[radial-gradient(closest-side,#a855f740,transparent)] blur-3xl" />
        <Reveal>
          <h2 className="h-display silver max-w-2xl text-4xl sm:text-5xl">Comment ça marche</h2>
        </Reveal>
        <Reveal as="ol" className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <GlassCard as="li" key={s.t} tilt={6} className="glass rounded-[28px] p-6">
              <span className="text-5xl font-semibold tracking-[-0.06em] text-white/15">{i + 1}</span>
              <h3 className="mt-6 text-lg font-semibold tracking-[-0.02em]">{s.t}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-mute">{s.d}</p>
            </GlassCard>
          ))}
        </Reveal>
      </section>

      {/* VENDEURS */}
      <section className="wrap mt-28">
        <GlassCard className="glass-strong relative overflow-hidden rounded-[36px] px-6 py-16 text-center sm:px-12 sm:py-24">
          <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-full size-[700px] -translate-x-1/2 -translate-y-1/3 rounded-full bg-[radial-gradient(closest-side,#a855f7aa,#7c3aed44_50%,transparent)] blur-xl" />
          <Reveal className="relative">
            <h2 className="h-display silver mx-auto max-w-3xl text-4xl sm:text-6xl">Ouvre ta boutique gaming.</h2>
            <p className="mx-auto mt-5 max-w-xl text-lg text-mute">Crée ta boutique, fais vérifier ton identité et publie tes offres gratuitement. La commission sera affichée avant l&apos;ouverture des paiements.</p>
            <div><Link href="/vendre" className="btn-brand mt-9 min-h-14 px-9 text-base">Créer ma boutique</Link></div>
          </Reveal>
        </GlassCard>
      </section>
    </>
  );
}
