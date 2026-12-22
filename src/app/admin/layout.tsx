import Link from "next/link";
import { signOut } from "@/app/actions";
import { AdminNav } from "@/components/admin/nav";
import { Avatar } from "@/components/admin/ui";
import { Logo } from "@/components/logo";
import { requireAdmin } from "@/lib/auth";
import { sql } from "@/lib/db";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const me = await requireAdmin();
  const [c] = await sql`select
    (select count(*)::int from listings where status = 'pending') as annonces,
    (select count(*)::int from users where seller_status = 'pending') as vendeurs,
    (select count(*)::int from orders where status in ('payment_sent','dispute')) as commandes,
    (select count(distinct listing_id)::int from reports where status = 'open') as signalements`;
  const counts = { "/admin/annonces": Number(c.annonces), "/admin/vendeurs": Number(c.vendeurs), "/admin/commandes": Number(c.commandes), "/admin/signalements": Number(c.signalements) };

  return (
    <div className="mx-auto grid w-full max-w-[1500px] flex-1 grid-cols-1 gap-4 p-3 sm:p-4 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-6">
      <aside className="glass-strong flex min-w-0 flex-col gap-6 rounded-[28px] p-4 lg:sticky lg:top-4 lg:h-[calc(100svh-2rem)] lg:p-5">
        <div className="flex items-center justify-between gap-3 px-1">
          <Logo />
          <span className="rounded-full bg-white/10 px-2 py-0.5 text-[11px] text-mute ring-1 ring-white/10 ring-inset">Admin</span>
        </div>
        <AdminNav counts={counts} />
        <div className="mt-auto hidden space-y-3 lg:block">
          <Link href="/" className="flex items-center gap-2 rounded-2xl px-3.5 py-2.5 text-sm text-mute transition hover:bg-white/6 hover:text-fg">
            <svg viewBox="0 0 24 24" className="size-[18px]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg>
            Retour au site
          </Link>
          <div className="flex items-center gap-3 rounded-2xl bg-white/6 p-3 ring-1 ring-white/10 ring-inset">
            <Avatar name={me.username} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{me.username}</p>
              <p className="truncate text-xs text-mute">Administrateur</p>
            </div>
            <form action={signOut}>
              <button className="grid size-8 place-items-center rounded-full text-mute hover:bg-white/10 hover:text-fg" aria-label="Se déconnecter">
                <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M15 4h4v16h-4 M10 8l-4 4 4 4 M6 12h10" /></svg>
              </button>
            </form>
          </div>
        </div>
      </aside>
      <main className="min-w-0 py-2 lg:py-6 lg:pr-2">{children}</main>
    </div>
  );
}
