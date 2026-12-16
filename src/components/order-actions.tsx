"use client";
import { useActionState, useState } from "react";
import { leaveReview, orderAction } from "@/app/actions";
import { SubmitButton } from "./submit-button";

function Msg({ s }: { s?: { error?: string; ok?: string } }) {
  if (!s) return null;
  return <p role="status" className={`rounded-xl px-4 py-3 text-sm ${s.error ? "bg-coral/15 text-coral" : "bg-mint/15 text-mint"}`}>{s.error ?? s.ok}</p>;
}

export function ActionButton({ order, action, children, className, confirm }: {
  order: string; action: string; children: React.ReactNode; className?: string; confirm?: string;
}) {
  const [state, run] = useActionState(orderAction, undefined);
  const [ask, setAsk] = useState(false);
  if (confirm && !ask)
    return <button type="button" className={className ?? "btn-brand"} onClick={() => setAsk(true)}>{children}</button>;
  return (
    <form action={run} className="space-y-2">
      <input type="hidden" name="order" value={order} />
      <input type="hidden" name="action" value={action} />
      {confirm && <p className="text-sm text-mute">{confirm}</p>}
      <div className="flex flex-wrap gap-2">
        <SubmitButton className={className ?? "btn-brand"}>{confirm ? "Oui, confirmer" : children}</SubmitButton>
        {confirm && <button type="button" className="btn-ghost" onClick={() => setAsk(false)}>Annuler</button>}
      </div>
      <Msg s={state} />
    </form>
  );
}

export function PaymentForm({ order, orange }: { order: string; orange: boolean }) {
  const [state, run] = useActionState(orderAction, undefined);
  return (
    <form action={run} className="space-y-4">
      <input type="hidden" name="order" value={order} />
      <input type="hidden" name="action" value="pay" />
      <fieldset className="grid grid-cols-2 gap-2">
        <legend className="label">J&apos;ai payé avec</legend>
        {[["wave", "Wave"], ...(orange ? [["orange-money", "Orange Money"]] : [])].map(([v, t]) => (
          <label key={v} className="flex min-h-12 cursor-pointer items-center gap-2 rounded-xl border border-line px-4 has-[:checked]:border-brand has-[:checked]:bg-brand/10">
            <input type="radio" name="method" value={v} required defaultChecked={v === "wave"} className="accent-[#7c3aed]" /> {t}
          </label>
        ))}
      </fieldset>
      <div>
        <label className="label" htmlFor="ref">Référence de la transaction</label>
        <input id="ref" name="ref" required maxLength={60} className="field" placeholder="ex : T_ABC123… (dans le SMS ou l'appli)" />
      </div>
      <Msg s={state} />
      <SubmitButton>J&apos;ai payé</SubmitButton>
    </form>
  );
}

export function DisputeForm({ order }: { order: string }) {
  const [state, run] = useActionState(orderAction, undefined);
  const [open, setOpen] = useState(false);
  if (!open) return <button type="button" onClick={() => setOpen(true)} className="text-sm font-semibold text-coral hover:underline">Signaler un problème</button>;
  return (
    <form action={run} className="space-y-3 rounded-xl border border-coral/40 p-4">
      <input type="hidden" name="order" value={order} />
      <input type="hidden" name="action" value="dispute" />
      <label className="label" htmlFor="reason">Explique le problème</label>
      <textarea id="reason" name="reason" required rows={3} maxLength={1000} className="field py-3" placeholder="ex : le vendeur a récupéré le compte hier soir" />
      <Msg s={state} />
      <div className="flex gap-2">
        <SubmitButton className="btn-coral">Ouvrir un litige</SubmitButton>
        <button type="button" className="btn-ghost" onClick={() => setOpen(false)}>Annuler</button>
      </div>
      <p className="text-xs text-mute">L&apos;argent reste bloqué. L&apos;équipe regarde les preuves du chat et décide.</p>
    </form>
  );
}

export function ReviewForm({ order, seller }: { order: string; seller: string }) {
  const [state, run] = useActionState(leaveReview, undefined);
  const [rating, setRating] = useState(0);
  if (state?.ok) return <Msg s={state} />;
  return (
    <form action={run} className="space-y-3">
      <input type="hidden" name="order" value={order} />
      <input type="hidden" name="seller" value={seller} />
      <input type="hidden" name="rating" value={rating} />
      <div className="flex gap-1" role="radiogroup" aria-label="Note">
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" role="radio" aria-checked={rating === n} aria-label={`${n} sur 5`} onClick={() => setRating(n)}
            className={`grid size-11 place-items-center rounded-xl text-2xl ${n <= rating ? "text-brand" : "text-white/25"}`}>★</button>
        ))}
      </div>
      <textarea name="comment" rows={2} maxLength={500} className="field py-3" placeholder="Une phrase sur ton achat (facultatif)" aria-label="Commentaire" />
      <Msg s={state} />
      <SubmitButton>Publier mon avis</SubmitButton>
    </form>
  );
}
