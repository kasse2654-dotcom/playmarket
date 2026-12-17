import type { Metadata } from "next";
import { Avatar, dayFr, Empty, PageHead, Pill, SELLER_STATUS } from "@/components/admin/ui";
import { sql } from "@/lib/db";

export const metadata: Metadata = { title: "Utilisateurs · Admin" };

export default async function Page({ searchParams }: PageProps<"/admin/utilisateurs">) {
  const { q } = await searchParams;
  const term = q ? `%${String(q).replace(/[%_\\]/g, "")}%` : null;
  const rows = await sql`select u.id, u.username, u.email, u.role, u.seller_status, u.created_at,
      (select count(*)::int from orders o where o.buyer_id = u.id) as purchases
    from users u
    where (${term}::text is null or u.username ilike ${term} or u.email ilike ${term})
    order by u.created_at desc limit 200`;

  return (
    <>
      <PageHead title="Utilisateurs" sub="Tous les comptes inscrits. Les informations sensibles ne sont jamais visibles sur les profils publics.">
        <form className="glass flex w-full items-center gap-2 rounded-full p-1.5 pl-4 sm:w-80">
          <label htmlFor="q" className="sr-only">Rechercher un utilisateur</label>
          <svg viewBox="0 0 24 24" className="size-4 shrink-0 text-mute" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
          <input id="q" name="q" defaultValue={q ? String(q) : ""} placeholder="Pseudo ou e-mail" className="h-9 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-mute" />
        </form>
      </PageHead>
      {rows.length === 0 ? (
        <Empty>Aucun utilisateur ne correspond.</Empty>
      ) : (
        <div className="glass overflow-hidden rounded-[28px]">
          <ul>
            {rows.map((u) => {
              const st = SELLER_STATUS[String(u.seller_status)];
              return (
                <li key={String(u.id)} className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-white/6 px-5 py-4 last:border-0">
                  <Avatar name={String(u.username)} />
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">{String(u.username)} {u.role === "admin" && <Pill tone="brand">Admin</Pill>}</p>
                    <p className="truncate text-sm text-mute">{String(u.email)}</p>
                  </div>
                  <span className="text-sm tabular-nums text-mute">{String(u.purchases)} achat(s)</span>
                  <Pill tone={st.tone}>{st.label}</Pill>
                  <span className="w-28 text-right text-sm text-mute">{dayFr(u.created_at)}</span>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </>
  );
}
