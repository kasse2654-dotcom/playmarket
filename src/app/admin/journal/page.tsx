import type { Metadata } from "next";
import { Avatar, dateFr, Empty, PageHead, Pill } from "@/components/admin/ui";
import { sql } from "@/lib/db";

export const metadata: Metadata = { title: "Journal · Admin" };

const ACTIONS: Record<string, { label: string; tone: "ok" | "bad" | "wait" | "mute" | "brand" }> = {
  "listing.active": { label: "Annonce publiée", tone: "ok" },
  "listing.rejected": { label: "Annonce refusée", tone: "bad" },
  "listing.hidden": { label: "Annonce masquée", tone: "mute" },
  "seller.verified": { label: "Vendeur vérifié", tone: "ok" },
  "seller.none": { label: "Vérification refusée", tone: "bad" },
  "seller.banned": { label: "Vendeur suspendu", tone: "bad" },
  "order.payment_confirmed": { label: "Paiement confirmé", tone: "brand" },
  "order.completed": { label: "Commande clôturée", tone: "ok" },
  "order.refunded": { label: "Remboursement", tone: "wait" },
  "game.accounts_allowed": { label: "Comptes ouverts", tone: "ok" },
  "game.accounts_review": { label: "Comptes sur validation", tone: "wait" },
  "game.accounts_forbidden": { label: "Comptes interdits", tone: "bad" },
  "report.listing_hidden": { label: "Annonce signalée masquée", tone: "bad" },
  "report.closed": { label: "Signalement classé", tone: "mute" },
  "kyc.doc_viewed": { label: "Pièce consultée", tone: "mute" },
  "kyc.selfie_viewed": { label: "Selfie consulté", tone: "mute" },
};

export default async function Page() {
  const rows = await sql`select l.*, u.username as admin_name,
      coalesce(li.title, us.username, '#' || o.number::text, l.target_id) as target_label
    from admin_logs l join users u on u.id = l.admin_id
    left join listings li on l.target_type = 'annonce' and li.id::text = l.target_id
    left join users us on l.target_type = 'vendeur' and us.id::text = l.target_id
    left join orders o on l.target_type = 'commande' and o.id::text = l.target_id
    order by l.created_at desc limit 300`;

  return (
    <>
      <PageHead title="Journal d'administration" sub="Chaque décision admin est enregistrée ici avec son auteur et sa date. Ces lignes ne peuvent être ni modifiées ni supprimées." />
      {rows.length === 0 ? (
        <Empty>Aucune action enregistrée pour l&apos;instant.</Empty>
      ) : (
        <div className="glass overflow-hidden rounded-[28px]">
          <ol>
            {rows.map((l) => {
              const a = ACTIONS[String(l.action)] ?? { label: String(l.action), tone: "mute" as const };
              return (
                <li key={String(l.id)} className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-white/6 px-5 py-4 last:border-0">
                  <span className="w-32 text-sm tabular-nums text-mute">{dateFr(l.created_at)}</span>
                  <Pill tone={a.tone}>{a.label}</Pill>
                  <span className="min-w-0 flex-1 truncate">
                    <span className="text-mute">{String(l.target_type)} · </span>{String(l.target_label)}
                    {l.detail ? <span className="block truncate text-xs text-mute">Motif : {String(l.detail)}</span> : null}
                  </span>
                  <span className="flex items-center gap-2 text-sm text-mute"><Avatar name={String(l.admin_name)} size="size-6" />{String(l.admin_name)}</span>
                </li>
              );
            })}
          </ol>
        </div>
      )}
    </>
  );
}
