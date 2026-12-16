import Link from "next/link";
import { Logo } from "./logo";
import { GAMES, PAY_NUMBERS, WHATSAPP } from "@/lib/constants";

export function Footer() {
  return (
    <footer className="mt-20 border-t border-line bg-night">
      <div className="wrap grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-3">
          <Logo />
          <p className="text-sm text-mute">
            La place de marché des joueurs du Sénégal. Ton argent reste bloqué jusqu&apos;à ce que le compte soit livré et sécurisé.
          </p>
        </div>
        <div>
          <h3 className="mb-3 font-display font-bold">Jeux</h3>
          <ul className="space-y-2 text-sm text-mute">
            {GAMES.map((g) => (
              <li key={g.slug}><Link href={`/comptes?jeu=${g.slug}`} className="hover:text-cream">{g.name}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="mb-3 font-display font-bold">PlayMarket</h3>
          <ul className="space-y-2 text-sm text-mute">
            <li><Link href="/#comment" className="hover:text-cream">Comment ça marche</Link></li>
            <li><Link href="/vendre" className="hover:text-cream">Vendre un compte</Link></li>
            <li><Link href="/regles" className="hover:text-cream">Règles et garantie</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="mb-3 font-display font-bold">Paiement</h3>
          <div className="flex flex-wrap gap-2">
            <span className="chip">Wave</span>
            {PAY_NUMBERS.orange && <span className="chip">Orange Money</span>}
          </div>
          {WHATSAPP && (
            <a href={`https://wa.me/${WHATSAPP}`} className="mt-4 inline-block text-sm text-gold hover:underline">
              Support WhatsApp : +{WHATSAPP}
            </a>
          )}
        </div>
      </div>
      <div className="wrap border-t border-line py-5 text-xs text-mute">
        © {new Date().getFullYear()} PlayMarket · Sénégal
      </div>
    </footer>
  );
}
