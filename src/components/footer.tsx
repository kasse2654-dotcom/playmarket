import { MotionToggle } from "./motion-toggle";
import Link from "next/link";
import { Logo } from "./logo";
import { CATEGORIES, WHATSAPP } from "@/lib/constants";

export function Footer() {
  return (
    <footer className="mt-28 border-t border-white/10 bg-black/30 backdrop-blur-xl">
      <div className="wrap grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div className="space-y-4">
          <Logo />
          <p className="max-w-xs text-sm text-mute">The Gaming Marketplace You Can Trust. Services et produits gaming, entre vendeurs vérifiés et acheteurs.</p>
        </div>
        <div>
          <h3 className="mb-4 font-display text-sm font-bold">Catégories</h3>
          <ul className="space-y-2.5 text-sm text-mute">
            {CATEGORIES.map((c) => <li key={c.slug}>{c.name}</li>)}
          </ul>
        </div>
        <div>
          <h3 className="mb-4 font-display text-sm font-bold">PlayMarket</h3>
          <ul className="space-y-2.5 text-sm text-mute">
            <li><Link href="/comptes" className="hover:text-fg">Offres</Link></li>
            <li><Link href="/#comment" className="hover:text-fg">Comment ça marche</Link></li>
            <li><Link href="/vendre" className="hover:text-fg">Devenir vendeur</Link></li>
            <li><Link href="/regles" className="hover:text-fg">Règles de la plateforme</Link></li>
            <li><Link href="/conditions" className="hover:text-fg">Conditions d&apos;utilisation</Link></li>
            <li><Link href="/confidentialite" className="hover:text-fg">Confidentialité</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="mb-4 font-display text-sm font-bold">Aide</h3>
          {WHATSAPP && (
            <a href={`https://wa.me/${WHATSAPP}`} className="text-sm text-brand-3 hover:underline">Support WhatsApp</a>
          )}
          <p className="mt-3 text-sm text-mute">Paiements : ouverture prochaine avec un prestataire agréé.</p>
        </div>
      </div>
      <div className="wrap flex items-center justify-between gap-4 border-t border-line py-4 text-xs text-mute">
        <span>© {new Date().getFullYear()} PlayMarket</span>
        <MotionToggle className="min-h-11 underline underline-offset-4 hover:text-fg" />
      </div>
    </footer>
  );
}
