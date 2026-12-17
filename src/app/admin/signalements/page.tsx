import type { Metadata } from "next";
import Link from "next/link";
import { adminReport } from "@/app/actions";
import { dateFr, Empty, PageHead, Pill } from "@/components/admin/ui";
import { sql } from "@/lib/db";

export const metadata: Metadata = { title: "Signalements · Admin" };

const REASON: Record<string, string> = {
  arnaque: "Arnaque",
  faux: "Annonce trompeuse",
  interdit: "Contenu interdit",
  autre: "Autre",
};

export default async function Page() {
  const rows = await sql`select r.*, l.title, l.status as listing_status, s.username as seller, u.username as reporter,
      (select count(*)::int from reports r2 where r2.listing_id = r.listing_id and r2.status = 'open') as total
    from reports r join listings l on l.id = r.listing_id join users s on s.id = l.seller_id join users u on u.id = r.reporter_id
    where r.status = 'open' order by r.created_at desc limit 200`;
  return (
    <>
      <PageHead title="Signalements" sub="Les annonces signalées par les membres. Masque l'annonce si le signalement est fondé, sinon classe-le." />
      {rows.length === 0 ? (
        <Empty>Aucun signalement en attente.</Empty>
      ) : (
        <ul className="space-y-3">
          {rows.map((r) => (
            <li key={String(r.id)} className="card flex flex-col gap-4 p-5 md:flex-row md:items-center">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Pill tone="bad">{REASON[String(r.reason)] ?? String(r.reason)}</Pill>
                  {Number(r.total) > 1 && <Pill tone="warn">{String(r.total)} signalements</Pill>}
                </div>
                <Link href={`/annonce/${r.listing_id}`} target="_blank" className="mt-2 block truncate font-semibold hover:underline">{String(r.title)}</Link>
                <p className="text-sm text-mute">Vendeur {String(r.seller)} · signalé par {String(r.reporter)} · {dateFr(String(r.created_at))}</p>
                {r.detail ? <p className="mt-2 text-sm text-fg/85">« {String(r.detail)} »</p> : null}
              </div>
              <form action={adminReport} className="flex shrink-0 gap-2">
                <input type="hidden" name="id" value={String(r.id)} />
                <button name="op" value="hide" className="btn-coral btn-sm">Masquer l&apos;annonce</button>
                <button name="op" value="close" className="btn-ghost btn-sm">Classer</button>
              </form>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
