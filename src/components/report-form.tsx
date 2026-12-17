"use client";
import { useActionState, useState } from "react";
import { reportListing } from "@/app/actions";
import { SubmitButton } from "./submit-button";

const REASONS = [
  { v: "arnaque", t: "Arnaque ou tentative d'arnaque" },
  { v: "faux", t: "Annonce fausse ou trompeuse" },
  { v: "interdit", t: "Contenu interdit par les règles" },
  { v: "autre", t: "Autre raison" },
];

export function ReportForm({ listing }: { listing: string }) {
  const [open, setOpen] = useState(false);
  const [state, action] = useActionState(reportListing, undefined);
  if (state?.ok) return <p role="status" className="text-sm text-mint">{state.ok}</p>;
  if (!open)
    return (
      <button type="button" onClick={() => setOpen(true)} className="inline-flex min-h-11 items-center gap-2 text-sm text-mute hover:text-coral">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M5 21V4h11l-2 4 2 4H5" /></svg>
        Signaler cette annonce
      </button>
    );
  return (
    <form action={action} className="card space-y-3 p-5">
      <input type="hidden" name="listing" value={listing} />
      <fieldset>
        <legend className="label">Pourquoi tu signales cette annonce ?</legend>
        <div className="space-y-1.5">
          {REASONS.map((r) => (
            <label key={r.v} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl px-3 text-sm ring-1 ring-white/10 ring-inset has-[:checked]:bg-coral/12 has-[:checked]:ring-coral/40">
              <input type="radio" name="reason" value={r.v} required className="accent-[#fb7185]" />
              {r.t}
            </label>
          ))}
        </div>
      </fieldset>
      <div>
        <label className="label" htmlFor="detail">Détails (facultatif)</label>
        <textarea id="detail" name="detail" rows={3} maxLength={500} className="field py-3" placeholder="Ce qui t'a alerté" />
      </div>
      {state?.error && <p role="alert" className="rounded-xl bg-coral/15 px-4 py-3 text-sm text-coral">{state.error}</p>}
      <div className="flex gap-2">
        <SubmitButton pendingText="Envoi…">Envoyer le signalement</SubmitButton>
        <button type="button" onClick={() => setOpen(false)} className="btn-ghost">Annuler</button>
      </div>
    </form>
  );
}
