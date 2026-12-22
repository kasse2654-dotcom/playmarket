import { ReportForm } from "@/components/report-form";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { buy } from "@/app/actions";
import { GameArt } from "@/components/game-art";
import { SubmitButton } from "@/components/submit-button";
import { getMe } from "@/lib/auth";
import { commissionOf, fcfa, gameBySlug, imageUrl, KINDS, PAYMENTS_OPEN } from "@/lib/constants";
import { getListing, getSellerStats } from "@/lib/data";

export async function generateMetadata({ params }: PageProps<"/annonce/[id]">): Promise<Metadata> {
  const { id } = await params;
  const l = await getListing(id);
  return { title: l?.title ?? "Annonce" };
}

const GUARANTEES = [
  "Badge « Identité vérifiée » quand le vendeur a passé les contrôles",
  "Échanges dans la messagerie PlayMarket, gardés comme preuves",
  "Avis publiés seulement après une vraie commande",
  "PlayMarket ne te demande jamais tes mots de passe",
];

export default async function Page({ params, searchParams }: PageProps<"/annonce/[id]">) {
  const { id } = await params;
  const { erreur } = await searchParams;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const [l, me] = await Promise.all([getListing(id), getMe()]);
  if (!l) notFound();
  const stats = await getSellerStats(l.seller_id);
  const g = gameBySlug(l.game);
  const mine = me?.id === l.seller_id;
  const available = l.status === "active";

  return (
    <div className="wrap py-10">
      <Link href={`/comptes?jeu=${l.game}`} className="text-sm text-mute hover:text-fg">← Offres {g?.name}</Link>
      <div className="mt-4 grid gap-8 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <div className="space-y-3">
          <div className="relative aspect-[5/3] overflow-hidden rounded-2xl bg-ink-3">
            {l.images[0] ? (
              <Image src={imageUrl(l.images[0])} alt={l.title} fill priority sizes="(max-width:1024px) 100vw, 700px" className="object-cover" />
            ) : (
              <GameArt game={l.game} title={l.title} />
            )}
          </div>
          {l.images.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {l.images.slice(1).map((src) => (
                <a key={src} href={imageUrl(src)} target="_blank" rel="noopener" className="relative aspect-square overflow-hidden rounded-xl bg-ink-3">
                  <Image src={imageUrl(src)} alt="Capture du compte" fill sizes="160px" className="object-cover" />
                </a>
              ))}
            </div>
          )}
          {l.description && (
            <div className="card mt-6 p-6">
              <h2 className="font-display text-xl font-bold">Description</h2>
              <p className="mt-3 whitespace-pre-line text-mute">{l.description}</p>
            </div>
          )}
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <div className="card p-6">
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span className="rounded-full px-2.5 py-0.5 font-semibold text-ink" style={{ background: g?.color }}>{g?.name}</span>
              <span className="text-mute">{KINDS[l.kind]}{l.level ? ` · ${l.level}` : ""}</span>
            </div>
            <h1 className="h-display mt-3 text-3xl">{l.title}</h1>
            {l.highlights.length > 0 && (
              <ul className="mt-4 space-y-1.5">
                {l.highlights.map((h) => (
                  <li key={h} className="flex gap-2"><span className="text-brand">◆</span>{h}</li>
                ))}
              </ul>
            )}
            <p className="mt-6 font-display text-4xl font-bold text-brand">{fcfa(l.price)}</p>
            {erreur && <p className="mt-4 rounded-xl bg-coral/15 px-4 py-3 text-sm text-coral">{String(erreur)}</p>}
            <div className="mt-5">
              {mine ? (
                <p className="rounded-xl bg-white/5 px-4 py-3 text-sm text-mute">
                  C&apos;est ton annonce. Tu recevras {fcfa(l.price - commissionOf(l.price))} après la vente.
                </p>
              ) : available && !PAYMENTS_OPEN ? (
                <div className="rounded-xl border border-brand-2/30 bg-brand/10 px-4 py-4 text-sm">
                  <p className="font-semibold text-fg">Les achats ouvrent bientôt</p>
                  <p className="mt-1 text-mute">On finalise un moyen de paiement agréé. Tu pourras commander cette offre dès son ouverture.</p>
                </div>
              ) : available ? (
                <form action={buy}>
                  <input type="hidden" name="listing" value={l.id} />
                  <SubmitButton className="btn-brand w-full text-lg">Commander</SubmitButton>
                </form>
              ) : (
                <p className="rounded-xl bg-white/5 px-4 py-3 text-center font-semibold">
                  {l.status === "sold" ? "Cette offre est vendue" : l.status === "reserved" ? "Réservé par un acheteur" : "Annonce en vérification"}
                </p>
              )}
            </div>
          </div>

          <div className="card p-6">
            <h2 className="font-display text-lg font-bold">Vendeur</h2>
            <div className="mt-3 flex items-center gap-3">
              <span className="grid size-11 place-items-center rounded-full bg-brand font-display text-lg font-bold text-white">
                {l.seller?.username.slice(0, 1).toUpperCase()}
              </span>
              <div>
                <Link href={`/vendeur/${encodeURIComponent(l.seller?.username ?? "")}`} className="font-semibold hover:underline">{l.seller?.username}</Link>
                <p className="text-sm text-mute">
                  {l.seller?.seller_status === "verified" ? <span className="text-mint">Identité vérifiée</span> : "Identité non vérifiée"}
                  {stats && stats.reviews_count > 0 && <> · ★ {stats.rating} ({stats.reviews_count} avis)</>}
                  {stats && stats.sales_count > 0 && <> · {stats.sales_count} vente{stats.sales_count > 1 ? "s" : ""}</>}
                </p>
              </div>
            </div>
          </div>

          <ReportForm listing={l.id} />

          {l.kind === "account" && (
            <div role="note" className="rounded-2xl bg-coral/12 p-5 text-sm ring-1 ring-coral/30 ring-inset">
              <p className="font-semibold text-coral">À savoir avant d&apos;acheter un compte</p>
              <p className="mt-1 text-fg/85">L&apos;éditeur du jeu peut bannir un compte revendu, même après la vente. PlayMarket ne peut pas l&apos;empêcher. Ne communique jamais ton mot de passe en dehors de la commande.</p>
            </div>
          )}

          <div className="card p-6">
            <h2 className="font-display text-lg font-bold">Ce que PlayMarket vérifie</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {GUARANTEES.map((t) => (
                <li key={t} className="flex gap-2.5 text-fg/85"><svg viewBox="0 0 24 24" className="mt-0.5 size-4 shrink-0 text-mint" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>{t}</li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
