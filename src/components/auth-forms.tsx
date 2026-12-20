"use client";
import Link from "next/link";
import { useActionState } from "react";
import { signIn, signUp } from "@/app/actions";
import { SubmitButton } from "./submit-button";

function Msg({ s }: { s?: { error?: string; ok?: string } }) {
  if (!s) return null;
  return (
    <p role="status" className={`rounded-xl px-4 py-3 text-sm ${s.error ? "bg-coral/15 text-coral" : "bg-mint/15 text-mint"}`}>
      {s.error ?? s.ok}
    </p>
  );
}

export function SignInForm({ next }: { next: string }) {
  const [state, action] = useActionState(signIn, undefined);
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="suite" value={next} />
      <div><label className="label" htmlFor="email">E-mail</label><input id="email" name="email" type="email" required autoComplete="email" className="field" /></div>
      <div><label className="label" htmlFor="password">Mot de passe</label><input id="password" name="password" type="password" required autoComplete="current-password" className="field" /></div>
      <Msg s={state} />
      <SubmitButton className="btn-brand w-full">Se connecter</SubmitButton>
      <p className="text-center text-sm text-mute">Pas encore de compte ? <Link href={`/inscription?suite=${encodeURIComponent(next)}`} className="text-brand hover:underline">Créer un compte</Link></p>
    </form>
  );
}

export function SignUpForm({ next }: { next: string }) {
  const [state, action] = useActionState(signUp, undefined);
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="suite" value={next} />
      <div><label className="label" htmlFor="username">Pseudo</label><input id="username" name="username" required minLength={3} maxLength={24} pattern="[a-zA-Z0-9_]+" className="field" placeholder="ex : Moussa_FF" /></div>
      <div><label className="label" htmlFor="phone">Ton numéro de téléphone</label><input id="phone" name="phone" type="tel" required inputMode="tel" autoComplete="tel" className="field" placeholder="77 123 45 67" /></div>
      <div><label className="label" htmlFor="email">E-mail</label><input id="email" name="email" type="email" required autoComplete="email" className="field" /></div>
      <div><label className="label" htmlFor="password">Mot de passe (8 caractères minimum)</label><input id="password" name="password" type="password" required minLength={8} autoComplete="new-password" className="field" /></div>
      <Msg s={state} />
      <SubmitButton className="btn-brand w-full">Créer mon compte</SubmitButton>
      <p className="text-center text-xs text-mute">En créant un compte, tu acceptes les <Link href="/conditions" className="underline hover:text-fg">conditions d&apos;utilisation</Link> et la <Link href="/confidentialite" className="underline hover:text-fg">politique de confidentialité</Link>.</p>
      <p className="text-center text-sm text-mute">Déjà inscrit ? <Link href={`/connexion?suite=${encodeURIComponent(next)}`} className="text-brand hover:underline">Se connecter</Link></p>
    </form>
  );
}
