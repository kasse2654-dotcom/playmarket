import Link from "next/link";
import { Suspense } from "react";
import { HeroArt } from "@/components/hero-art";
import { ListingCard } from "@/components/listing-card";
import { CATEGORIES, PAYMENTS_OPEN } from "@/lib/constants";
import { getListings } from "@/lib/data";

const STEPS = [
  { t: "Trouve une offre", d: "Cherche par catégorie ou par jeu, compare les boutiques et les avis." },
  { t: "Échange avec le vendeur", d: "Pose tes questions dans la messagerie PlayMarket. Les échanges servent de preuve." },
  { t: "Commande", d: PAYMENTS_OPEN ? "Paie par un moyen de paiement agréé. Frais et commission affichés avant." : "Ouverture prochaine, avec un prestataire de paiement agréé." },
  { t: "Confirme et note", d: "Confirme la livraison ou signale un problème, puis laisse un avis lié à ta commande." },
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
      <div className="card relative grid place-items-center gap-3 overflow-hidden p-12 text-center">
        <div className="grid-bg pointer-events-none absolute inset-0 opacity-70 [mask-image:radial-gradient(closest-side,#000,transparent)]" />
        <p className="relative font-display text-xl font-bold">Les premières boutiques ouvrent</p>
        <p className="relative max-w-md text-mute">Coach, graphiste, monteur, organisateur de tournois ? Publie ta première offre et fais partie des vendeurs fondateurs.</p>
        <Link href="/vendre" className="btn-brand relative mt-2">Créer ma boutique</Link>
      </div>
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
      <section className="relative overflow-hidden">
        <div className="grid-bg pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_70%_60%_at_70%_40%,#000,transparent)]" />
        <div className="wrap relative grid items-center gap-10 pb-16 pt-10 md:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] md:pb-24 md:pt-16">
          <div className="hero-in">
            <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-brand-2/30 bg-brand/10 px-3.5 py-1.5 text-sm text-brand-3">
              <span className="size-2 rounded-full bg-brand-2 shadow-[0_0_10px_#a855f7]" />
              The Gaming Marketplace You Can Trust
            </p>
            <h1 className="h-display text-[clamp(34px,5vw,62px)] font-extrabold">
              Les services gaming, entre joueurs de confiance
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-mute">
              Coaching, design, montage, tournois, accessoires. Des vendeurs à l&apos;identité vérifiée, une messagerie intégrée et des avis liés à de vraies commandes.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/comptes" className="btn-brand min-h-14 px-8 text-base">Explorer les offres</Link>
              <Link href="/vendre" className="btn-ghost min-h-14 px-8 text-base">Devenir vendeur</Link>
            </div>
            {!PAYMENTS_OPEN && (
              <p className="mt-6 text-sm text-mute">
                Ouverture en cours : les boutiques se créent dès maintenant, les achats ouvrent avec un paiement agréé.
              </p>
            )}
          </div>
          <HeroArt />
        </div>
      </section>

      {/* CATÉGORIES */}
      <section className="wrap" aria-labelledby="categories">
        <div className="mb-8 max-w-2xl">
          <h2 id="categories" className="h-display text-2xl sm:text-4xl">Tout l&apos;univers gaming au même endroit</h2>
        </div>
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {CATEGORIES.map((c, i) => (
            <li
              key={c.slug}
              className={`chamfer relative overflow-hidden p-6 ring-1 ring-inset ring-white/10 ${
                i === 0 ? "bg-gradient-to-br from-brand to-[#4c1d95]" : "bg-ink-2"
              }`}
            >
              <svg viewBox="0 0 24 24" className={`size-7 ${i === 0 ? "text-white" : "text-brand-2"}`} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d={c.icon} />
              </svg>
              <h3 className="mt-5 font-display text-lg font-bold">{c.name}</h3>
              <p className={`mt-1.5 text-sm leading-relaxed ${i === 0 ? "text-white/80" : "text-mute"}`}>{c.d}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* OFFRES */}
      <section className="wrap mt-24">
        <div className="mb-7 flex items-end justify-between gap-4">
          <h2 className="h-display text-2xl sm:text-4xl">Dernières offres</h2>
          <Link href="/comptes" className="shrink-0 text-sm font-semibold text-brand-3 hover:underline">Tout voir</Link>
        </div>
        <Suspense fallback={<div className="h-72 animate-pulse rounded-2xl bg-ink-2" />}>
          <Latest />
        </Suspense>
      </section>

      {/* CONFIANCE */}
      <section className="relative mt-24 overflow-hidden border-y border-line bg-night py-20">
        <div className="grid-bg pointer-events-none absolute inset-0 opacity-70" />
        <div className="pointer-events-none absolute -left-40 top-0 size-[480px] rounded-full bg-brand/20 blur-3xl" />
        <div className="wrap relative grid gap-12 lg:grid-cols-[minmax(0,.9fr)_minmax(0,1.1fr)]">
          <div>
            <h2 className="h-display text-3xl sm:text-5xl">Ce qu&apos;on contrôle, on te le dit</h2>
            <p className="mt-4 max-w-md text-lg text-mute">
              Pas de fausses promesses. Voici exactement ce que PlayMarket vérifie pour que tu saches à qui tu as affaire.
            </p>
          </div>
          <ul className="grid gap-px overflow-hidden rounded-2xl bg-line sm:grid-cols-2">
            {TRUST.map((x) => (
              <li key={x.t} className="bg-ink-2 p-6">
                <svg viewBox="0 0 24 24" className="size-6 text-brand-2" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d={x.icon} />
                </svg>
                <h3 className="mt-4 font-display text-base font-bold">{x.t}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-mute">{x.d}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* COMMENT ÇA MARCHE */}
      <section id="comment" className="wrap mt-24">
        <h2 className="h-display max-w-2xl text-3xl sm:text-5xl">Comment ça marche</h2>
        <ol className="relative mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div aria-hidden="true" className="absolute left-0 right-0 top-[22px] hidden h-px bg-gradient-to-r from-brand-2 via-brand/40 to-transparent lg:block" />
          {STEPS.map((s, i) => (
            <li key={s.t} className="relative">
              <span className="relative grid size-11 place-items-center rounded-full bg-ink-3 font-display text-sm font-bold text-brand-3 ring-1 ring-brand-2/40">
                {i + 1}
              </span>
              <h3 className="mt-5 font-display text-base font-bold">{s.t}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-mute">{s.d}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* VENDEURS */}
      <section className="wrap mt-24">
        <div className="chamfer-lg relative overflow-hidden bg-gradient-to-br from-[#8b5cf6] via-brand to-[#3b0764] p-8 sm:p-14">
          <div className="grid-bg pointer-events-none absolute inset-0 opacity-50 [mask-image:linear-gradient(90deg,transparent,#000)]" />
          <span aria-hidden="true" className="pointer-events-none absolute -bottom-10 -right-4 font-display text-[clamp(120px,22vw,280px)] font-extrabold leading-none text-white/[.07]">PM</span>
          <div className="relative max-w-2xl">
            <h2 className="h-display text-3xl sm:text-5xl">Ouvre ta boutique gaming</h2>
            <p className="mt-4 text-lg text-white/80">
              Coach, graphiste, monteur, organisateur ? Crée ta boutique, fais vérifier ton identité et publie tes offres gratuitement. La commission sera affichée avant l&apos;ouverture des paiements.
            </p>
            <Link href="/vendre" className="btn mt-8 min-h-14 bg-white px-8 text-base text-ink hover:bg-white/90">Créer ma boutique</Link>
          </div>
        </div>
      </section>
    </>
  );
}
