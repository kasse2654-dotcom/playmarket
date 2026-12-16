import Link from "next/link";
import { Suspense } from "react";
import { HeroArt } from "@/components/hero-art";
import { ListingCard } from "@/components/listing-card";
import { GAMES, PAY_LABEL, PAY_NUMBERS } from "@/lib/constants";
import { getListings } from "@/lib/data";

const STEPS = [
  { t: "Choisis un compte", d: "Des annonces de vendeurs vérifiés, avec captures récentes." },
  { t: "Paie PlayMarket", d: `Par ${PAY_LABEL}. L'argent reste bloqué chez nous.`, key: true },
  { t: "Reçois les accès", d: "Le vendeur livre dans le chat PlayMarket, sous 24 h." },
  { t: "Sécurise le compte", d: "Mot de passe, e-mail, numéro : une checklist te guide." },
  { t: "48 h de garantie", d: "Un problème ? On regarde les preuves et tu es remboursé.", key: true },
  { t: "Le vendeur est payé", d: "Seulement quand tout est en ordre." },
];

const SCAMS = [
  { t: "Payé, jamais livré", d: "Ton argent reste bloqué tant que tu n'as pas reçu le compte." },
  { t: "Compte récupéré", d: "48 h de garantie après la sécurisation, et le vendeur est banni." },
  { t: "Fausses captures", d: "Vendeurs vérifiés par pièce d'identité et vidéo du compte." },
  { t: "Faux intermédiaire", d: "Tout se passe sur PlayMarket. Jamais en privé." },
];

async function Latest() {
  const list = await getListings({ limit: 8 });
  if (list.length === 0)
    return (
      <div className="card grid place-items-center gap-3 p-10 text-center">
        <p className="font-display text-xl font-bold">Les premières annonces arrivent</p>
        <p className="max-w-md text-mute">Tu as un compte à vendre ? Sois parmi les premiers vendeurs vérifiés de PlayMarket.</p>
        <Link href="/vendre" className="btn-gold">Publier une annonce</Link>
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
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute -right-40 -top-40 size-[520px] rounded-full bg-coral/15 blur-3xl" />
        <div className="wrap relative grid items-center gap-10 py-12 md:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] md:py-20">
          <div>
            <span className="chip mb-5 text-gold">
              <span className="size-2 rounded-full bg-mint" /> Séquestre sécurisé · Sénégal
            </span>
            <h1 className="h-display text-[clamp(36px,5.6vw,60px)]">
              Achète et vends tes comptes de jeux <span className="text-gold">sans arnaque</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg text-mute">
              Ton argent reste bloqué chez PlayMarket jusqu&apos;à ce que le compte soit livré et sécurisé. Le vendeur n&apos;est payé qu&apos;après 48 h sans problème.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/comptes" className="btn-gold">Voir les comptes</Link>
              <Link href="/vendre" className="btn-ghost">Vendre mon compte</Link>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-mute">
              <span>Paiement <b className="text-cream">Wave</b>{PAY_NUMBERS.orange && <> et <b className="text-cream">Orange Money</b></>}</span>
              <span>Commission vendeur <b className="text-cream">8 %</b></span>
            </div>
          </div>
          <HeroArt />
        </div>
      </section>

      <section className="wrap">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {GAMES.map((g) => (
            <Link
              key={g.slug}
              href={`/comptes?jeu=${g.slug}`}
              className="group relative overflow-hidden rounded-2xl p-5 text-plum transition hover:-translate-y-1"
              style={{ background: g.color }}
            >
              <span className="absolute -right-6 -top-6 size-28 rounded-full bg-white/20" />
              <span className="relative block font-display text-3xl font-bold opacity-80">{g.short}</span>
              <span className="relative mt-6 block font-display text-lg font-bold">{g.name}</span>
              <span className="relative text-sm opacity-80">Comptes et {g.currency}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="wrap mt-16">
        <div className="mb-6 flex items-end justify-between gap-4">
          <h2 className="h-display text-3xl sm:text-4xl">Dernières annonces</h2>
          <Link href="/comptes" className="text-sm font-semibold text-gold hover:underline">Tout voir</Link>
        </div>
        <Suspense fallback={<div className="h-72 animate-pulse rounded-2xl bg-plum-2" />}>
          <Latest />
        </Suspense>
      </section>

      <section id="comment" className="mt-20 bg-cream py-16 text-plum">
        <div className="wrap">
          <h2 className="h-display text-3xl sm:text-4xl">Personne n&apos;envoie rien directement à l&apos;autre</h2>
          <p className="mt-3 max-w-2xl text-plum/75">PlayMarket se place au milieu de chaque vente. Tout se passe dans le chat de la commande, pour garder les preuves.</p>
          <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {STEPS.map((s, i) => (
              <li key={s.t} className={`rounded-2xl p-6 ${s.key ? "bg-gold" : "bg-white"}`}>
                <span className="grid size-10 place-items-center rounded-full bg-plum font-display font-bold text-gold">{i + 1}</span>
                <h3 className="mt-4 font-display text-xl font-bold">{s.t}</h3>
                <p className="mt-1 text-plum/75">{s.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="wrap mt-20 grid gap-10 lg:grid-cols-[minmax(0,.9fr)_minmax(0,1.1fr)]">
        <div>
          <h2 className="h-display text-3xl sm:text-4xl">Les 4 arnaques que PlayMarket bloque</h2>
          <p className="mt-3 text-mute">Sur WhatsApp et TikTok, celui qui envoie en premier prend tout le risque. Ici, personne ne le prend.</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {SCAMS.map((s) => (
            <div key={s.t} className="card p-5">
              <h3 className="font-display text-lg font-bold">
                <span className="mr-2 text-coral line-through decoration-2">{s.t}</span>
              </h3>
              <p className="mt-2 text-sm text-mute">{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="wrap mt-20">
        <div className="grid items-center gap-8 overflow-hidden rounded-3xl bg-coral p-8 text-white sm:p-12 md:grid-cols-2">
          <div>
            <p className="font-display text-[clamp(64px,10vw,110px)] font-bold leading-none text-gold">8 %</p>
            <p className="mt-2 text-lg">de commission, seulement quand ta vente réussit. Publier est gratuit.</p>
          </div>
          <div>
            <h2 className="h-display text-3xl">Vends ton compte en toute sécurité</h2>
            <p className="mt-3 text-white/85">Fais vérifier ton identité une fois, publie ton annonce avec des captures, et reçois ton argent par Wave dès la fin de la garantie.</p>
            <Link href="/vendre" className="btn mt-6 bg-plum text-gold hover:bg-night">Commencer à vendre</Link>
          </div>
        </div>
      </section>
    </>
  );
}
