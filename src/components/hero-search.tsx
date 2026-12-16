"use client";
import { useEffect, useState } from "react";

const IDEAS = ["un coach eFootball", "un logo pour ton équipe", "un monteur pour tes vidéos", "un arbitre pour ton tournoi", "une manette pro"];

// Barre de recherche du hero : les idées défilent dans le champ, la recherche mène au catalogue.
export function HeroSearch() {
  const [i, setI] = useState(0);
  const [focus, setFocus] = useState(false);
  useEffect(() => {
    if (focus || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((n) => (n + 1) % IDEAS.length), 2600);
    return () => clearInterval(t);
  }, [focus]);

  return (
    <form action="/comptes" className="glass-strong group mx-auto flex w-full max-w-2xl items-center gap-2 rounded-full p-2 pl-5 sm:pl-6 transition focus-within:shadow-[inset_0_1px_0_#ffffff47,inset_0_0_0_1px_#c084fc,0_0_0_6px_#7c3aed33,0_30px_80px_-30px_#000]">
      <svg viewBox="0 0 24 24" className="size-5 shrink-0 text-mute" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
        <circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" />
      </svg>
      <label htmlFor="hero-q" className="sr-only">Rechercher une offre</label>
      <div className="relative min-w-0 flex-1">
        <input
          id="hero-q"
          name="q"
          autoComplete="off"
          onFocus={() => setFocus(true)}
          onBlur={(e) => setFocus(e.currentTarget.value !== "")}
          className="peer h-12 w-full bg-transparent text-base text-fg outline-none placeholder:text-transparent sm:text-lg"
          placeholder="Rechercher"
        />
        <span aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-center overflow-hidden whitespace-nowrap [mask-image:linear-gradient(90deg,#000_85%,transparent)] text-base text-mute peer-[:not(:placeholder-shown)]:hidden sm:text-lg">
          Trouve&nbsp;
          <span key={i} className="text-fg/90 motion-safe:animate-[rise_.5s_cubic-bezier(.2,.7,.2,1)_both]">{IDEAS[i]}</span>
        </span>
      </div>
      <button className="btn-brand min-h-12 shrink-0 px-4 sm:px-7" aria-label="Rechercher">
        <svg viewBox="0 0 24 24" className="size-5 sm:hidden" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
        <span className="hidden sm:inline">Rechercher</span>
      </button>
    </form>
  );
}
