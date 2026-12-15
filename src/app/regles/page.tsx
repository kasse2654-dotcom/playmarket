import type { Metadata } from "next";

export const metadata: Metadata = { title: "Règles et garantie" };

const RULES = [
  ["L'acheteur paie PlayMarket", "Jamais le vendeur directement. Un paiement en dehors de PlayMarket n'est pas garanti."],
  ["Tout se passe dans le chat de la commande", "Les accès, les captures et les échanges restent comme preuves en cas de litige."],
  ["Vendeurs vérifiés", "Pièce d'identité et numéro vérifiés avant de pouvoir vendre."],
  ["Livraison sous 24 h", "Si le vendeur ne livre pas 24 h après le paiement, l'acheteur est remboursé."],
  ["48 h de garantie", "Elle commence quand l'acheteur a sécurisé le compte. Un problème pendant ce temps : l'argent reste bloqué et on tranche avec les preuves."],
  ["Commission de 8 %", "Payée par le vendeur sur le prix de vente (minimum 500 FCFA), seulement quand la vente réussit."],
  ["Fraude = bannissement à vie", "Le vendeur qui reprend un compte ou ment sur le contenu est banni, et l'acheteur remboursé."],
  ["PlayMarket ne demande jamais ton code", "Ni code Wave, ni code Orange Money, ni code de validation reçu par SMS."],
];

export default function Page() {
  return (
    <div className="wrap max-w-3xl py-12">
      <h1 className="h-display text-4xl">Règles et garantie</h1>
      <p className="mt-3 text-mute">Ces règles protègent l&apos;acheteur et le vendeur honnête. En utilisant PlayMarket, tu les acceptes.</p>
      <ol className="mt-8 space-y-3">
        {RULES.map(([t, d], i) => (
          <li key={t} className="card flex gap-4 p-5">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-gold font-display font-bold text-plum">{i + 1}</span>
            <div><h2 className="font-display text-lg font-bold">{t}</h2><p className="mt-1 text-mute">{d}</p></div>
          </li>
        ))}
      </ol>
      <div className="mt-8 rounded-2xl border border-coral/40 bg-coral/10 p-5 text-sm">
        <b>À savoir :</b> les éditeurs des jeux (Garena, Konami, Activision, Tencent) interdisent souvent la vente de comptes dans leurs conditions d&apos;utilisation. Un compte acheté peut être banni par le jeu. PlayMarket protège la transaction entre joueurs, pas contre une décision de l&apos;éditeur.
      </div>
    </div>
  );
}
