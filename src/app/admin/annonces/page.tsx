import type { Metadata } from "next";
import Link from "next/link";
import { adminListing } from "@/app/actions";
import { Avatar, dateFr, Empty, LISTING_STATUS, PageHead, Pill, Tabs } from "@/components/admin/ui";
import { fcfa, gameBySlug, KINDS } from "@/lib/constants";
import { sql } from "@/lib/db";

export const metadata: Metadata = { title: "Annonces · Admin" };

const TABS = ["pending", "active", "rejected", "hidden"] as const;

export default async function Page({ searchParams }: PageProps<"/admin/annonces">) {
  const { statut } = await searchParams;
  const current = TABS.includes(String(statut) as (typeof TABS)[number]) ? String(statut) : "pending";
  const [counts, rows] = await Promise.all([
    sql`select status, count(*)::int as n from listings group by status`,
    sql`select l.id, l.title, l.game, l.kind, l.price, l.images, l.created_at, l.status, l.review_note, u.username, u.seller_status
        from listings l join users u on u.id = l.seller_id where l.status = ${current} order by l.created_at desc limit 100`,
  ]);
  const n = (s: string) => Number(counts.find((c) => c.status === s)?.n ?? 0);

  return (
    <>
      <PageHead title="Annonces" sub="Les offres propres de vendeurs vérifiés sont publiées automatiquement. Ici arrivent les offres douteuses et celles masquées après plusieurs signalements." />
      <Tabs base="/admin/annonces" current={current} items={TABS.map((t) => ({ key: t, label: LISTING_STATUS[t].label, count: n(t) }))} />
      {rows.length === 0 ? (
        <Empty>Aucune annonce dans cette liste.</Empty>
      ) : (
        <ul className="space-y-3">
          {rows.map((l) => (
            <li key={String(l.id)} className="glass flex flex-wrap items-center gap-4 rounded-[24px] p-4 sm:p-5">
              <div className="grid size-14 shrink-0 place-items-center rounded-2xl text-lg font-semibold tracking-[-0.04em]" style={{ background: `radial-gradient(120% 120% at 0 0, ${gameBySlug(String(l.game))?.color ?? "#7c3aed"}, #1a1a28)` }}>
                {gameBySlug(String(l.game))?.short}
              </div>
              <div className="min-w-0 flex-1">
                <Link href={`/annonce/${l.id}`} className="font-medium hover:text-brand-3">{String(l.title)}</Link>
                <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-mute">
                  <span>{gameBySlug(String(l.game))?.name} · {KINDS[String(l.kind) as keyof typeof KINDS]}</span>
                  <span className="flex items-center gap-1.5"><Avatar name={String(l.username)} size="size-5" />{String(l.username)}{l.seller_status === "verified" && <span className="text-mint">✓</span>}</span>
                  <span>{(l.images as string[]).length} image(s)</span>
                  <span>{dateFr(l.created_at)}</span>
                </p>
                {l.review_note ? <p className="mt-1 text-sm text-amber-300">{String(l.review_note)}</p> : null}
              </div>
              <span className="text-lg font-semibold tabular-nums tracking-[-0.03em]">{fcfa(Number(l.price))}</span>
              {current === "pending" ? (
                <form action={adminListing} className="flex gap-2">
                  <input type="hidden" name="id" value={String(l.id)} />
                  <button name="status" value="active" className="btn-brand btn-sm">Publier</button>
                  <button name="status" value="rejected" className="btn-ghost btn-sm">Refuser</button>
                </form>
              ) : current === "active" ? (
                <form action={adminListing}>
                  <input type="hidden" name="id" value={String(l.id)} />
                  <button name="status" value="hidden" className="btn-ghost btn-sm">Masquer</button>
                </form>
              ) : (
                <Pill tone={LISTING_STATUS[current].tone}>{LISTING_STATUS[current].label}</Pill>
              )}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
