import Link from "next/link";
import { Suspense } from "react";
import { getMe } from "@/lib/auth";
import { Logo } from "./logo";

async function UserZone() {
  const me = await getMe();
  if (!me)
    return (
      <div className="flex items-center gap-2">
        <Link href="/connexion" className="btn-ghost btn-sm hidden sm:inline-flex">Connexion</Link>
        <Link href="/inscription" className="btn-gold btn-sm">Créer un compte</Link>
      </div>
    );
  return (
    <div className="flex items-center gap-2">
      {me.role === "admin" && <Link href="/admin" className="btn-ghost btn-sm">Admin</Link>}
      <Link href="/vendre" className="btn-ghost btn-sm hidden sm:inline-flex">Vendre</Link>
      <Link href="/mon-compte" className="btn-gold btn-sm">
        <span className="grid size-6 place-items-center rounded-full bg-plum text-xs text-gold">
          {me.username.slice(0, 1).toUpperCase()}
        </span>
        Mon espace
      </Link>
    </div>
  );
}

export function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-plum/90 backdrop-blur">
      <div className="wrap flex h-16 items-center gap-6">
        <Logo />
        <nav className="hidden items-center gap-6 text-sm text-mute md:flex">
          <Link href="/comptes" className="hover:text-cream">Comptes</Link>
          <Link href="/#comment" className="hover:text-cream">Comment ça marche</Link>
          <Link href="/vendre" className="hover:text-cream">Vendre</Link>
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
