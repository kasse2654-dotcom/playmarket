// Maquette illustrative de l'accueil : une offre, son vendeur vérifié et le suivi de commande.
// Les cartes arrivent l'une après l'autre au chargement (une seule fois).
export function HeroArt() {
  return (
    <div
      className="relative mx-auto aspect-[3/4.4] w-full max-w-[540px] sm:aspect-square"
      role="img"
      aria-label="Exemple d'offre PlayMarket : coaching eFootball par un vendeur à l'identité vérifiée, avec le suivi de la commande"
    >
      {/* halo et anneaux */}
      <div className="absolute inset-[8%] rounded-full bg-[radial-gradient(closest-side,#7c3aedaa,#a855f733_55%,transparent)] blur-2xl" />
      <div className="absolute inset-[4%] rounded-full border border-brand-2/15" />
      <div className="absolute inset-[18%] rounded-full border border-dashed border-brand-2/20" />

      {/* carte vendeur */}
      <div className="hero-card absolute left-0 top-[5%] w-[72%] sm:w-[58%] rotate-[-5deg] [animation-delay:.15s]">
        <div className="chamfer bg-ink-2/95 p-4 ring-1 ring-white/10 backdrop-blur sm:p-5">
          <div className="flex items-center gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-full bg-gradient-to-br from-brand-3 to-brand font-display text-sm font-bold">
              NK
            </span>
            <div className="min-w-0">
              <p className="truncate font-display text-sm font-bold">Nova Coaching</p>
              <p className="mt-0.5 flex items-center gap-1 text-xs text-mint">
                <svg viewBox="0 0 24 24" className="size-3.5" fill="currentColor" aria-hidden="true"><path d="M12 2l2.6 2.3 3.4-.4.9 3.3 3 1.7-1.3 3.1 1.3 3.1-3 1.7-.9 3.3-3.4-.4L12 22l-2.6-2.3-3.4.4-.9-3.3-3-1.7L3.4 12 2.1 8.9l3-1.7.9-3.3 3.4.4z" /></svg>
                Identité vérifiée
              </p>
            </div>
          </div>
          <p className="mt-4 border-t border-line pt-3 text-xs text-mute"><b className="text-fg">4,9</b> sur 5</p>
        </div>
      </div>

      {/* carte offre */}
      <div className="hero-card absolute right-0 top-[24%] w-[80%] sm:w-[66%] rotate-[3deg] [animation-delay:.35s]">
        <div className="chamfer overflow-hidden bg-ink-2 ring-1 ring-white/10">
          <div className="relative h-24 bg-gradient-to-br from-[#2f7cf6] to-[#1e3a8a] sm:h-28">
            <span className="absolute bottom-2 right-3 font-display text-5xl font-extrabold text-white/15 sm:text-6xl">eF</span>
            <span className="absolute left-3 top-3 rounded-full bg-black/40 px-2.5 py-1 text-[11px] font-semibold">Coaching</span>
          </div>
          <div className="p-4 sm:p-5">
            <p className="font-display text-sm font-bold leading-snug sm:text-base">Séance d&apos;analyse eFootball, 1 h</p>
            <div className="mt-3 flex items-end justify-between">
              <div>
                <p className="font-display text-lg font-bold text-brand-3">10 000 XOF</p>
                <p className="text-[11px] text-mute">environ 15,24 EUR</p>
              </div>
              <span className="chamfer-sm bg-brand px-3 py-1.5 text-xs font-semibold">Voir l&apos;offre</span>
            </div>
          </div>
        </div>
      </div>

      {/* carte suivi */}
      <div className="hero-card absolute bottom-[3%] left-[2%] w-[78%] sm:left-[6%] sm:w-[62%] rotate-[-2deg] [animation-delay:.55s]">
        <div className="chamfer bg-ink-2/95 p-4 ring-1 ring-white/10 backdrop-blur sm:p-5">
          <p className="text-xs text-mute">Commande PM-1042</p>
          <ol className="mt-3 space-y-2.5 text-xs sm:text-sm">
            {[
              ["Commande passée", true],
              ["Séance planifiée", true],
              ["Prestation réalisée", false],
            ].map(([t, done], i) => (
              <li key={String(t)} className="flex items-center gap-2.5">
                <span
                  className={`hero-step grid size-5 shrink-0 place-items-center rounded-full text-[10px] font-bold ${
                    done ? "bg-brand text-white" : "bg-white/10 text-mute ring-1 ring-white/15"
                  }`}
                  style={{ animationDelay: `${0.9 + i * 0.25}s` }}
                >
                  {done ? "✓" : i + 1}
                </span>
                <span className={done ? "text-fg" : "text-mute"}>{t}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
