"use client";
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

export function ListingForm({ userId }: { userId: string }) {
  const [state, action] = useActionState(createListing, undefined);
  const [price, setPrice] = useState(0);
  return (
    <form action={action} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="game">Jeu</label>
          <select id="game" name="game" required className="field" defaultValue="">
            <option value="" disabled>Choisir…</option>
            {GAMES.map((g) => <option key={g.slug} value={g.slug}>{g.name}</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="kind">Type</label>
          <select id="kind" name="kind" className="field" defaultValue="account">
            <option value="account">Compte</option>
            <option value="topup">Recharge (diamants, CP, UC, coins)</option>
            <option value="service">Service (boosting, coaching)</option>
          </select>
        </div>
      </div>
      <div><label className="label" htmlFor="title">Titre</label><input id="title" name="title" required minLength={4} maxLength={80} className="field" placeholder="ex : Compte niveau 72 avec skin Dragon Bleu" /></div>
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
      <p className="text-xs text-mute">L&apos;équipe PlayMarket vérifie chaque annonce avant de la mettre en ligne.</p>
    </form>
  );
}
