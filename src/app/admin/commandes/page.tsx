import type { Metadata } from "next";
import Link from "next/link";
import { Avatar, dateFr, Empty, PageHead, Pill, Tabs } from "@/components/admin/ui";
import { fcfa, ORDER_STATUS } from "@/lib/constants";
import { sql } from "@/lib/db";

export const metadata: Metadata = { title: "Commandes · Admin" };

const TABS = [
  { key: "", label: "En cours" },
  { key: "payment_sent", label: "Paiements à vérifier" },
  { key: "dispute", label: "Litiges" },
  { key: "done", label: "Terminées" },
];
const TONE = { wait: "wait", ok: "brand", warn: "warn", bad: "bad", done: "ok" } as const;

export default async function Page({ searchParams }: PageProps<"/admin/commandes">) {
  const { statut } = await searchParams;
  const current = TABS.some((t) => t.key === statut) ? String(statut) : "";
  const filter =
    current === "done" ? ["completed", "refunded", "cancelled"]
    : current ? [current]
    : ["awaiting_payment", "payment_sent", "paid", "delivered", "secured", "dispute"];
  const [counts, rows] = await Promise.all([
    sql`select
      count(*) filter (where status not in ('completed','refunded','cancelled'))::int as open,
      count(*) filter (where status = 'payment_sent')::int as payment_sent,
      count(*) filter (where status = 'dispute')::int as dispute,
      count(*) filter (where status in ('completed','refunded','cancelled'))::int as done
      from orders`,
    sql`select o.id, o.number, o.amount, o.status, o.created_at, o.dispute_reason, l.title, b.username as buyer, s.username as seller
        from orders o join listings l on l.id = o.listing_id join users b on b.id = o.buyer_id join users s on s.id = o.seller_id
        where o.status = any(${filter}) order by o.created_at desc limit 100`,
  ]);
  const c = counts[0];
  const count = { "": c.open, payment_sent: c.payment_sent, dispute: c.dispute, done: c.done } as Record<string, unknown>;

  return (
    <>
      <PageHead title="Commandes et litiges" sub="Ouvre une commande pour voir la conversation, les preuves et l'historique complet avant de décider." />
      <Tabs base="/admin/commandes" current={current} items={TABS.map((t) => ({ ...t, count: Number(count[t.key]) }))} />
      {rows.length === 0 ? (
        <Empty>Aucune commande dans cette liste.</Empty>
      ) : (
        <div className="glass overflow-hidden rounded-[28px]">
          <table className="w-full text-sm">
            <thead className="hidden text-left text-xs text-mute md:table-header-group">
              <tr className="border-b border-white/8">
                <th className="px-5 py-3.5 font-medium">Commande</th>
                <th className="px-5 py-3.5 font-medium">Acheteur → vendeur</th>
                <th className="px-5 py-3.5 font-medium">Statut</th>
                <th className="px-5 py-3.5 text-right font-medium">Montant</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((o) => {
                const st = ORDER_STATUS[String(o.status)];
                return (
                  <tr key={String(o.id)} className="group grid grid-cols-[1fr_auto] gap-x-4 gap-y-2 border-b border-white/6 px-5 py-4 last:border-0 hover:bg-white/5 md:table-row md:p-0">
                    <td className="md:px-5 md:py-4">
                      <Link href={`/commande/${o.id}`} className="font-medium after:absolute hover:text-brand-3">
                        <span className="mr-2 tabular-nums text-mute">#{String(o.number)}</span>{String(o.title)}
                      </Link>
                      <p className="mt-0.5 text-xs text-mute">{dateFr(o.created_at)}</p>
                      {o.dispute_reason ? <p className="mt-1.5 text-xs text-orange-200">« {String(o.dispute_reason)} »</p> : null}
                    </td>
                    <td className="col-span-2 row-start-2 md:px-5 md:py-4">
                      <span className="flex items-center gap-2 text-mute">
                        <Avatar name={String(o.buyer)} size="size-6" /> {String(o.buyer)}
                        <span aria-hidden="true">→</span>
                        <Avatar name={String(o.seller)} size="size-6" /> {String(o.seller)}
                      </span>
                    </td>
                    <td className="row-start-3 md:px-5 md:py-4"><Pill tone={TONE[st?.tone ?? "wait"]}>{st?.label ?? String(o.status)}</Pill></td>
                    <td className="row-start-1 text-right font-semibold tabular-nums md:px-5 md:py-4">{fcfa(Number(o.amount))}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
