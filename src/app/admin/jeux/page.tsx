import type { Metadata } from "next";
import Image from "next/image";
import { adminGamePolicy } from "@/app/actions";
import { PageHead, Pill } from "@/components/admin/ui";
import { sql } from "@/lib/db";
import { GAMES } from "@/lib/constants";

export const metadata: Metadata = { title: "Jeux · Admin" };

const POLICY = {
  allowed: { label: "Comptes autorisés", tone: "ok" as const, d: "Les vendeurs vérifiés peuvent publier des comptes. Chaque annonce passe quand même par la modération." },
  review: { label: "Sur validation", tone: "wait" as const, d: "Les annonces de comptes sont acceptées mais attendent ton accord avant d'être visibles." },
  forbidden: { label: "Comptes interdits", tone: "bad" as const, d: "Personne ne peut vendre de compte. Les annonces existantes sont masquées." },
};

export default async function Page() {
  const rows = await sql`select p.*, (select count(*) from listings l where l.game = p.game and l.kind = 'account' and l.status = 'active') as active
    from game_policies p`;
  const byGame = new Map(rows.map((r) => [String(r.game), r]));
  return (
    <>
      <PageHead
        title="Jeux et vente de comptes"
        sub="Tu choisis jeu par jeu si la vente de comptes est ouverte. Les éditeurs peuvent bannir un compte revendu : les acheteurs voient cet avertissement sur chaque annonce de compte."
      />
      <ul className="grid gap-4 md:grid-cols-2">
        {GAMES.map((g) => {
          const r = byGame.get(g.slug);
          const cur = (String(r?.accounts ?? "review")) as keyof typeof POLICY;
          return (
            <li key={g.slug} className="card overflow-hidden">
              <div className="relative h-32">
                <Image src={g.image} alt="" fill sizes="(max-width:768px) 100vw, 480px" className="object-cover" />
                <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-night to-transparent" />
                <div className="absolute inset-x-4 bottom-3 flex items-end justify-between gap-2">
                  <div>
                    <h2 className="text-xl font-semibold text-white">{g.name}</h2>
                    <p className="text-xs text-white/70">Éditeur : {String(r?.publisher ?? "—")}</p>
                  </div>
                  <Pill tone={POLICY[cur].tone}>{POLICY[cur].label}</Pill>
                </div>
              </div>
              <div className="p-4">
                <p className="text-sm text-mute">{POLICY[cur].d}</p>
                <p className="mt-2 text-xs text-mute">Annonces de comptes en ligne : <b className="text-fg tabular-nums">{String(r?.active ?? 0)}</b></p>
                <form action={adminGamePolicy} className="mt-4 flex flex-wrap gap-2">
                  <input type="hidden" name="game" value={g.slug} />
                  {(Object.keys(POLICY) as (keyof typeof POLICY)[]).map((k) => (
                    <button key={k} name="accounts" value={k} disabled={k === cur} className={k === cur ? "btn-brand btn-sm opacity-100" : "btn-ghost btn-sm"}>
                      {POLICY[k].label}
                    </button>
                  ))}
                </form>
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
