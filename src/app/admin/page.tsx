import type { Metadata } from "next";
import Link from "next/link";
import { Bars } from "@/components/admin/bars";
import { Avatar, dateFr, PageHead, Panel } from "@/components/admin/ui";
import { GlassCard } from "@/components/glass-card";
import { fcfa } from "@/lib/constants";
import { sql } from "@/lib/db";

export const metadata: Metadata = { title: "Tableau de bord · Admin" };

const LOG_LABEL: Record<string, string> = {
  "listing.active": "a publié l'annonce",
  "listing.rejected": "a refusé l'annonce",
  "listing.hidden": "a masqué l'annonce",
  "seller.verified": "a vérifié le vendeur",
  "seller.none": "a refusé la vérification de",
  "seller.banned": "a suspendu le vendeur",
  "game.accounts_allowed": "a ouvert la vente de comptes pour",
  "game.accounts_review": "a mis sous validation la vente de comptes pour",
  "game.accounts_forbidden": "a interdit la vente de comptes pour",
  "report.listing_hidden": "a masqué après signalement l'annonce",
  "report.closed": "a classé un signalement sur",
  "kyc.doc_viewed": "a consulté la pièce de",
  "kyc.selfie_viewed": "a consulté le selfie de",
  "order.payment_confirmed": "a confirmé le paiement de la commande",
  "order.completed": "a clôturé la commande",
  "order.refunded": "a remboursé la commande",
};

export default async function Page() {
  const [[k], days, logs] = await Promise.all([
    sql`select
      (select count(*)::int from users) as users,
      (select count(*)::int from users where created_at > now() - interval '7 days') as users_7d,
      (select count(*)::int from users where seller_status = 'verified') as sellers,
      (select count(*)::int from users where seller_status = 'pending') as sellers_pending,
      (select count(*)::int from listings where status = 'active') as listings,
      (select count(*)::int from listings where status = 'pending') as listings_pending,
      (select count(*)::int from orders where status not in ('completed','refunded','cancelled')) as orders_open,
      (select count(*)::int from orders where status = 'payment_sent') as payments_pending,
      (select count(*)::int from orders where status = 'dispute') as disputes,
      (select coalesce(sum(amount),0)::int from orders where status = 'completed') as volume,
      (select coalesce(sum(commission),0)::int from orders where status = 'completed') as commissions,
      (select count(*)::int from orders where status = 'completed') as completed`,
    sql`select to_char(d, 'YYYY-MM-DD') as day, count(o.id)::int as value
        from generate_series(current_date - 13, current_date, interval '1 day') d
        left join orders o on o.created_at::date = d::date
        group by d order by d`,
    sql`select l.*, u.username as admin_name,
          coalesce(li.title, us.username, '#' || o.number::text, l.target_id) as target_label
        from admin_logs l join users u on u.id = l.admin_id
        left join listings li on l.target_type = 'annonce' and li.id::text = l.target_id
        left join users us on l.target_type = 'vendeur' and us.id::text = l.target_id
        left join orders o on l.target_type = 'commande' and o.id::text = l.target_id
        order by l.created_at desc limit 6`,
  ]);

  const kpis = [
    { label: "Utilisateurs", value: String(k.users), note: `+${k.users_7d} cette semaine`, href: "/admin/utilisateurs" },
    { label: "Vendeurs vérifiés", value: String(k.sellers), note: `${k.sellers_pending} en attente`, href: "/admin/vendeurs" },
    { label: "Annonces publiées", value: String(k.listings), note: `${k.listings_pending} à valider`, href: "/admin/annonces" },
    { label: "Commandes en cours", value: String(k.orders_open), note: `${k.disputes} litige${Number(k.disputes) > 1 ? "s" : ""} ouvert${Number(k.disputes) > 1 ? "s" : ""}`, href: "/admin/commandes" },
  ];

  const tasks = [
    { n: Number(k.listings_pending), t: "annonce", tp: "annonces", d: "à relire avant publication", href: "/admin/annonces" },
    { n: Number(k.sellers_pending), t: "vendeur", tp: "vendeurs", d: "à vérifier", href: "/admin/vendeurs" },
    { n: Number(k.payments_pending), t: "paiement", tp: "paiements", d: "à contrôler", href: "/admin/commandes?statut=payment_sent" },
    { n: Number(k.disputes), t: "litige", tp: "litiges", d: "à trancher", href: "/admin/commandes?statut=dispute" },
  ].filter((x) => x.n > 0);

  const chart = days.map((d) => ({
    day: String(d.day),
    value: Number(d.value),
    label: new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short" }).format(new Date(`${d.day}T12:00:00`)),
  }));
  const total14 = chart.reduce((t, d) => t + d.value, 0);

  return (
    <>
      <PageHead title="Tableau de bord" sub="Ce qui se passe sur PlayMarket, et ce qui attend ta décision." />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((x) => (
          <GlassCard key={x.label} tilt={6} className="glass rounded-[24px]">
            <Link href={x.href} className="block rounded-[24px] p-5 outline-none focus-visible:ring-2 focus-visible:ring-brand-3">
              <p className="text-sm text-mute">{x.label}</p>
              <p className="mt-3 text-4xl font-semibold tabular-nums tracking-[-0.05em]">{x.value}</p>
              <p className="mt-1 text-xs text-mute">{x.note}</p>
            </Link>
          </GlassCard>
        ))}
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <Panel title="Commandes, 14 derniers jours" action={<span className="text-sm tabular-nums text-mute">{total14} au total</span>}>
          <Bars data={chart} />
        </Panel>

        <Panel title="À traiter">
          {tasks.length === 0 ? (
            <div className="grid place-items-center gap-2 py-10 text-center">
              <span className="grid size-12 place-items-center rounded-full bg-mint/15 text-mint ring-1 ring-mint/30">✓</span>
              <p className="font-medium">Tout est à jour</p>
              <p className="text-sm text-mute">Aucune décision en attente.</p>
            </div>
          ) : (
            <ul className="space-y-2">
              {tasks.map((x) => (
                <li key={x.href}>
                  <Link href={x.href} className="group flex items-center gap-4 rounded-2xl bg-white/5 p-3.5 ring-1 ring-white/8 ring-inset transition hover:bg-white/10">
                    <span className="grid size-11 place-items-center rounded-xl bg-brand/25 text-lg font-semibold tabular-nums text-brand-3 ring-1 ring-brand-3/30 ring-inset">{x.n}</span>
                    <span className="flex-1 text-sm">
                      <b className="font-medium">{x.n > 1 ? x.tp : x.t}</b> <span className="text-mute">{x.d}</span>
                    </span>
                    <svg viewBox="0 0 24 24" className="size-4 text-mute transition group-hover:translate-x-0.5 group-hover:text-fg" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
        <Panel title="Ventes terminées">
          <dl className="grid grid-cols-2 gap-4">
            <div><dt className="text-sm text-mute">Volume</dt><dd className="mt-1 text-2xl font-semibold tabular-nums tracking-[-0.03em]">{fcfa(Number(k.volume))}</dd></div>
            <div><dt className="text-sm text-mute">Commissions (simulation)</dt><dd className="mt-1 text-2xl font-semibold tabular-nums tracking-[-0.03em]">{fcfa(Number(k.commissions))}</dd></div>
            <div><dt className="text-sm text-mute">Commandes</dt><dd className="mt-1 text-2xl font-semibold tabular-nums tracking-[-0.03em]">{String(k.completed)}</dd></div>
          </dl>
          <p className="mt-5 rounded-2xl bg-white/5 px-4 py-3 text-xs leading-relaxed text-mute ring-1 ring-white/8 ring-inset">
            Les paiements ne passent pas encore par un prestataire agréé : ces chiffres servent au suivi, pas à la comptabilité.
          </p>
        </Panel>

        <Panel title="Dernières actions admin" action={<Link href="/admin/journal" className="text-sm text-mute hover:text-fg">Tout le journal</Link>}>
          {logs.length === 0 ? (
            <p className="text-sm text-mute">Aucune action enregistrée pour l&apos;instant.</p>
          ) : (
            <ol className="relative space-y-4 before:absolute before:bottom-2 before:left-[17px] before:top-2 before:w-px before:bg-white/10">
              {logs.map((l) => (
                <li key={String(l.id)} className="relative flex items-start gap-3">
                  <Avatar name={String(l.admin_name)} />
                  <p className="pt-1.5 text-sm leading-relaxed">
                    <b className="font-medium">{String(l.admin_name)}</b>{" "}
                    <span className="text-mute">{LOG_LABEL[String(l.action)] ?? String(l.action)}</span>{" "}
                    <span>{String(l.target_label)}</span>
                    <span className="block text-xs text-mute">{dateFr(l.created_at)}</span>
                  </p>
                </li>
              ))}
            </ol>
          )}
        </Panel>
      </div>
    </>
  );
}
