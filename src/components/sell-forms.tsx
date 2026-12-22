"use client";
import Image from "next/image";
import { useActionState, useState } from "react";
import { createListing, requestVerification } from "@/app/actions";
import { commissionOf, fcfa, GAMES } from "@/lib/constants";
import { PhotoPicker } from "./photo-picker";
import { SubmitButton } from "./submit-button";
import { Uploader } from "./uploader";

function Msg({ s }: { s?: { error?: string; ok?: string } }) {
  if (!s) return null;
  return <p role="status" className={`rounded-xl px-4 py-3 text-sm ${s.error ? "bg-coral/15 text-coral" : "bg-mint/15 text-mint"}`}>{s.error ?? s.ok}</p>;
}

export function VerificationForm() {
  const [state, action] = useActionState(requestVerification, undefined);
  if (state?.ok) return <Msg s={state} />;
  return (
    <form action={action} className="space-y-5">
      <div><label className="label" htmlFor="full_name">Nom complet (comme sur la pièce)</label><input id="full_name" name="full_name" required className="field" /></div>
      <fieldset>
        <legend className="label">Tes deux photos</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          <PhotoPicker name="doc" label="Ta carte d'identité" hint="Recto, lisible, sans reflet" capture="environment" />
          <PhotoPicker name="selfie" label="Selfie avec ta carte" hint="Ton visage et la carte dans la même photo" capture="user" />
        </div>
        <p className="mt-3 text-xs text-mute">Seule l&apos;équipe PlayMarket voit ces photos, et chaque consultation est enregistrée. Elles servent à bloquer les arnaqueurs. On passera à un prestataire de vérification d&apos;identité agréé dès que possible.</p>
      </fieldset>
      <Msg s={state} />
      <SubmitButton>Envoyer ma demande</SubmitButton>
    </form>
  );
}

export function ListingForm({ userId, policies }: { userId: string; policies: Record<string, string> }) {
  const [state, action] = useActionState(createListing, undefined);
  const [price, setPrice] = useState(0);
  const [game, setGame] = useState("");
  const [kind, setKind] = useState("service");
  const accountsClosed = game !== "" && policies[game] === "forbidden";
  const kinds = [
    { v: "service", t: "Service", d: "Coaching, design, montage" },
    { v: "topup", t: "Recharge", d: "Diamants, CP, UC, coins" },
    { v: "account", t: "Compte", d: accountsClosed ? "Fermé pour ce jeu" : policies[game] === "allowed" ? "Ouvert pour ce jeu" : "Sur validation" },
  ];
  return (
    <form action={action} className="space-y-6">
      <fieldset>
        <legend className="label">Jeu</legend>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {GAMES.map((g) => (
            <label key={g.slug} className={`group relative block aspect-[4/5] cursor-pointer overflow-hidden rounded-2xl ring-inset transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand-3 ${game === g.slug ? "ring-2 ring-brand-3 shadow-[0_0_32px_#7c3aed66]" : "ring-1 ring-white/12 opacity-75 hover:opacity-100"}`}>
              <Image src={g.image} alt="" fill sizes="(max-width:640px) 45vw, 160px" className="object-cover transition duration-500 group-hover:scale-105" />
              <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-night via-night/20 to-transparent" />
              <span className="absolute inset-x-3 bottom-3 text-sm font-semibold text-white">{g.name}</span>
              {game === g.slug && (
                <span aria-hidden="true" className="absolute right-2.5 top-2.5 grid size-6 place-items-center rounded-full bg-brand text-white">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
                </span>
              )}
              <input type="radio" name="game" value={g.slug} required className="sr-only" checked={game === g.slug} onChange={() => { setGame(g.slug); if (policies[g.slug] === "forbidden" && kind === "account") setKind("service"); }} />
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="label">Ce que tu vends</legend>
        <div className="grid gap-2 sm:grid-cols-3">
          {kinds.map((k) => {
            const off = k.v === "account" && accountsClosed;
            return (
              <label key={k.v} className={`flex flex-col rounded-2xl px-4 py-3 ring-inset transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand-3 ${off ? "cursor-not-allowed opacity-45 ring-1 ring-white/10" : "cursor-pointer"} ${kind === k.v && !off ? "bg-brand/18 ring-2 ring-brand-3" : "bg-white/5 ring-1 ring-white/12 hover:bg-white/8"}`}>
                <input type="radio" name="kind" value={k.v} disabled={off} checked={kind === k.v && !off} onChange={() => setKind(k.v)} className="sr-only" />
                <span className="font-semibold">{k.t}</span>
                <span className="text-xs text-mute">{k.d}</span>
              </label>
            );
          })}
        </div>
        {kind === "account" && !accountsClosed && (
          <p className="mt-3 rounded-xl bg-coral/12 px-4 py-3 text-xs text-fg/85 ring-1 ring-coral/25 ring-inset">L&apos;éditeur du jeu peut bannir un compte revendu. Les acheteurs verront cet avertissement. Ne mets jamais de mot de passe dans l&apos;annonce.</p>
        )}
      </fieldset>

      <div><label className="label" htmlFor="title">Titre</label><input id="title" name="title" required minLength={4} maxLength={80} className="field" placeholder="ex : Coaching eFootball, analyse de 3 matchs" /></div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className="label" htmlFor="level">Niveau ou rang</label><input id="level" name="level" maxLength={40} className="field" placeholder="ex : Niveau 72, Légendaire" /></div>
        <div>
          <label className="label" htmlFor="price">Prix (FCFA)</label>
          <input id="price" name="price" type="number" min={500} step={500} required inputMode="numeric" className="field" onChange={(e) => setPrice(Number(e.target.value) || 0)} />
          {price >= 500 && <p className="mt-1.5 text-xs text-mute">Tu recevras <b className="text-brand">{fcfa(price - commissionOf(price))}</b> (commission {fcfa(commissionOf(price))}).</p>}
        </div>
      </div>
      <div><label className="label" htmlFor="highlights">Points forts (un par ligne, 6 maximum)</label><textarea id="highlights" name="highlights" rows={3} className="field py-3" placeholder={"Skin Dragon Bleu\nArme évolutive AK\nLié à un Gmail dédié"} /></div>
      <div><label className="label" htmlFor="description">Description</label><textarea id="description" name="description" rows={5} maxLength={2000} className="field py-3" placeholder="Ce qui est inclus, comment le compte est lié (Gmail, Facebook, Konami ID…)" /></div>
      <Uploader name="images" userId={userId} label="Captures du compte (6 maximum)" hint="Captures récentes : pseudo, niveau, skins, inventaire. La première sert de photo principale." />
      <Msg s={state} />
      <SubmitButton pendingText="Publication…">Publier l&apos;annonce</SubmitButton>
      <p className="text-xs text-mute">Chaque annonce est contrôlée avant publication. Si un point doit être vérifié, l&apos;équipe PlayMarket la relit d&apos;abord.</p>
    </form>
  );
}
