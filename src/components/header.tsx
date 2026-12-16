import Link from "next/link";
import { Suspense } from "react";
import { getMe } from "@/lib/auth";
import { Logo } from "./logo";

async function UserZone() {
  const me = await getMe();
  if (!me)
    return (
      <div className="flex items-center gap-2">
        <Link href="/connexion" className="btn btn-sm hidden text-mute hover:text-fg sm:inline-flex">Connexion</Link>
        <Link href="/inscription" className="btn-brand btn-sm">Créer un compte</Link>
      </div>
    );
  return (
    <div className="flex items-center gap-2">
      {me.role === "admin" && <Link href="/admin" className="btn-ghost btn-sm">Admin</Link>}
      <Link href="/vendre" className="btn-ghost btn-sm hidden sm:inline-flex">Vendre</Link>
      <Link href="/mon-compte" className="btn-brand btn-sm">
        <span className="grid size-6 place-items-center rounded-full bg-ink text-xs text-brand">
          {me.username.slice(0, 1).toUpperCase()}
        </span>
        Mon espace
      </Link>
    </div>
  );
}

export function Header() {
  return (
    <header className="sticky top-0 z-30 px-3 pt-3 sm:px-4 sm:pt-4">
      <div className="glass-strong mx-auto flex h-16 max-w-[1200px] items-center gap-6 rounded-full pl-5 pr-2.5">
        <Logo />
        <nav className="hidden items-center gap-1 text-sm text-mute md:flex">
          <Link href="/comptes" className="rounded-full px-3.5 py-2 transition hover:bg-white/8 hover:text-fg">Offres</Link>
          <Link href="/#comment" className="rounded-full px-3.5 py-2 transition hover:bg-white/8 hover:text-fg">Comment ça marche</Link>
          <Link href="/vendre" className="rounded-full px-3.5 py-2 transition hover:bg-white/8 hover:text-fg">Vendre</Link>
        </nav>
        <div className="ml-auto">
          <Suspense fallback={<div className="h-10 w-32" />}>
            <UserZone />
          </Suspense>
        </div>
      </div>
    </header>
  );
}
