import type { Metadata } from "next";
import { ListingForm, VerificationForm } from "@/components/sell-forms";
import { requireMe } from "@/lib/auth";
import { sql } from "@/lib/db";

export const metadata: Metadata = { title: "Vendre" };

const STEPS = [
  { t: "Vérifie ton identité", d: "Ta carte d'identité et un selfie avec la carte. Une seule fois." },
  { t: "Publie ton offre", d: "La modération la relit avant de la mettre en ligne." },
  { t: "Livre et sois payé", d: "Les paiements passeront par un prestataire agréé dès l'ouverture des achats." },
];

export default async function Page() {
  const me = await requireMe("/vendre");
  const st = me.seller_status;
  const current = st === "none" || st === "banned" ? 0 : 1;
  const policies = Object.fromEntries((await sql`select game, accounts from game_policies`).map((r) => [String(r.game), String(r.accounts)]));

  return (
    <div className="wrap py-10 sm:py-14">
      <div className="grid gap-8 lg:grid-cols-[320px_minmax(0,1fr)] lg:gap-12">
        <aside className="lg:sticky lg:top-28 lg:self-start">
          <h1 className="h-display silver text-4xl sm:text-5xl">Vends sur PlayMarket.</h1>
          <p className="mt-3 text-mute">Publier est gratuit. Tu paies 8 % de commission seulement quand ta vente réussit.</p>

          <ol className="mt-8 space-y-1" aria-label="Étapes">
            {STEPS.map((s, i) => {
              const done = i < current;
              const now = i === current;
              return (
                <li key={s.t} aria-current={now ? "step" : undefined} className="relative flex gap-4 pb-6 last:pb-0">
                  {i < STEPS.length - 1 && <span aria-hidden="true" className={`absolute left-[15px] top-9 h-[calc(100%-2.5rem)] w-px ${done ? "bg-brand-3" : "bg-white/12"}`} />}
                  <span className={`grid size-8 shrink-0 place-items-center rounded-full text-sm font-semibold ${done ? "bg-brand text-white" : now ? "bg-white/12 text-fg ring-2 ring-brand-3 shadow-[0_0_20px_#a855f766]" : "bg-white/6 text-mute ring-1 ring-white/12 ring-inset"}`}>
                    {done ? <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg> : i + 1}
                  </span>
                  <span>
                    <span className={`block font-semibold ${now ? "text-fg" : done ? "text-fg/80" : "text-mute"}`}>{s.t}</span>
                    <span className="mt-0.5 block text-sm text-mute">{s.d}</span>
                  </span>
                </li>
              );
            })}
          </ol>

          <div className="glass mt-8 rounded-2xl p-5 text-sm">
            <p className="font-semibold">Pourquoi on vérifie les vendeurs</p>
            <p className="mt-1.5 text-mute">Pour bloquer les arnaqueurs. Tes photos ne sont jamais publiées : seule l&apos;équipe PlayMarket peut les voir, et chaque consultation est enregistrée.</p>
          </div>
        </aside>

        <section className="glass-strong rounded-[28px] p-5 sm:p-8">
          {st === "banned" ? (
            <p className="text-coral">Ton compte vendeur est bloqué. Contacte le support PlayMarket.</p>
          ) : st === "none" ? (
            <>
              <h2 className="text-2xl font-semibold tracking-[-0.03em]">Vérifie ton identité</h2>
              <p className="mb-6 mt-2 text-mute">Une seule fois. Les acheteurs verront le badge « Vérifié » sur tes offres.</p>
              <VerificationForm />
            </>
          ) : (
            <>
              {st === "pending" && (
                <p className="mb-6 rounded-2xl bg-brand/15 px-4 py-3 text-sm text-brand-3 ring-1 ring-brand/30 ring-inset">
                  Ton identité est en cours de vérification, sous 24 h. Tu peux déjà préparer ton offre : elle sera mise en ligne après validation.
                </p>
              )}
              <h2 className="mb-6 text-2xl font-semibold tracking-[-0.03em]">Nouvelle offre</h2>
              <ListingForm userId={me.id} policies={policies} />
            </>
          )}
        </section>
      </div>
    </div>
  );
}
