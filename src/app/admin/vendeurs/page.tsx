import type { Metadata } from "next";
import { adminSeller } from "@/app/actions";
import { Avatar, dayFr, Empty, PageHead, Pill, SELLER_STATUS, Tabs } from "@/components/admin/ui";
import { sql } from "@/lib/db";

export const metadata: Metadata = { title: "Vendeurs · Admin" };

const TABS = ["pending", "verified", "banned"] as const;

export default async function Page({ searchParams }: PageProps<"/admin/vendeurs">) {
  const { statut } = await searchParams;
  const current = TABS.includes(String(statut) as (typeof TABS)[number]) ? String(statut) : "pending";
  const [counts, rows] = await Promise.all([
    sql`select seller_status as s, count(*)::int as n from users group by seller_status`,
    sql`select u.id, u.username, u.full_name, u.phone, u.created_at, (u.id_doc is not null) as has_doc,
          (select count(*)::int from listings l where l.seller_id = u.id and l.status = 'active') as listings,
          (select count(*)::int from orders o where o.seller_id = u.id and o.status = 'completed') as sales
        from users u where u.seller_status = ${current} order by u.created_at desc limit 100`,
  ]);
  const n = (s: string) => Number(counts.find((c) => c.s === s)?.n ?? 0);

  return (
    <>
      <PageHead title="Vendeurs" sub="Un vendeur ne publie qu'après vérification de son identité. Le badge veut dire « contrôles faits », pas « vendeur infaillible »." />
      <Tabs base="/admin/vendeurs" current={current} items={TABS.map((t) => ({ key: t, label: SELLER_STATUS[t].label, count: n(t) }))} />
      {current === "pending" && (
        <p className="mb-4 rounded-2xl bg-amber-400/8 px-4 py-3 text-sm text-amber-200 ring-1 ring-amber-300/20 ring-inset">
          Étape suivante prévue : confier les pièces d&apos;identité à un prestataire KYC, pour que PlayMarket ne garde plus de copie.
        </p>
      )}
      {rows.length === 0 ? (
        <Empty>Personne dans cette liste.</Empty>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {rows.map((u) => (
            <div key={String(u.id)} className="glass rounded-[24px] p-5">
              <div className="flex items-center gap-3">
                <Avatar name={String(u.username)} size="size-11" />
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{String(u.username)}</p>
                  <p className="truncate text-sm text-mute">{String(u.full_name ?? "")} · {String(u.phone ?? "")}</p>
                </div>
                <Pill tone={SELLER_STATUS[current].tone}>{SELLER_STATUS[current].label}</Pill>
              </div>
              <dl className="mt-4 grid grid-cols-3 gap-2 rounded-2xl bg-white/5 p-3 text-center ring-1 ring-white/8 ring-inset">
                <div><dt className="text-[11px] text-mute">Inscrit le</dt><dd className="mt-0.5 text-sm">{dayFr(u.created_at)}</dd></div>
                <div><dt className="text-[11px] text-mute">Annonces</dt><dd className="mt-0.5 text-sm tabular-nums">{String(u.listings)}</dd></div>
                <div><dt className="text-[11px] text-mute">Ventes</dt><dd className="mt-0.5 text-sm tabular-nums">{String(u.sales)}</dd></div>
              </dl>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                {Boolean(u.has_doc) && current === "pending" && (
                  <a href={`/api/admin/piece/${u.id}`} target="_blank" rel="noopener" className="text-sm text-brand-3 hover:underline">Voir la pièce</a>
                )}
                {Boolean(u.has_doc) && current === "pending" && (
                  <a href={`/api/admin/piece/${u.id}?photo=selfie`} target="_blank" rel="noopener" className="mr-auto text-sm text-brand-3 hover:underline">Voir le selfie</a>
                )}
                <form action={adminSeller} className="ml-auto flex flex-wrap gap-2">
                  <input type="hidden" name="id" value={String(u.id)} />
                  {current === "pending" && <button name="status" value="verified" className="btn-brand btn-sm">Vérifier</button>}
                  {current === "pending" && <button name="status" value="none" className="btn-ghost btn-sm">Refuser</button>}
                  {current !== "banned" && <button name="status" value="banned" className="btn-ghost btn-sm text-coral">Suspendre</button>}
                  {current === "banned" && <button name="status" value="verified" className="btn-ghost btn-sm">Réactiver</button>}
                </form>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
