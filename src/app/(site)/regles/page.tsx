import type { Metadata } from "next";

export const metadata: Metadata = { title: "Règles de la plateforme" };

const RULES = [
  ["Tout se passe sur PlayMarket", "Messages, commande et livraison restent dans la plateforme. Une demande de paiement en dehors de PlayMarket doit être signalée."],
  ["Vendeurs vérifiés", "Un vendeur ne publie qu'après la vérification de son identité. Le badge « Identité vérifiée » veut dire que les contrôles ont été faits, pas que le vendeur est infaillible."],
  ["Offres contrôlées", "Chaque offre passe un contrôle automatique avant publication, et les offres douteuses sont vérifiées par l'équipe. Une offre interdite par l'éditeur du jeu ou par la loi est refusée."],
  ["Comptes de jeux", "La vente, le prêt ou le partage de comptes n'est pas ouvert par défaut. Plusieurs éditeurs l'interdisent, et PlayMarket applique les règles jeu par jeu."],
  ["Jamais de mot de passe", "PlayMarket ne demande jamais tes mots de passe, codes de connexion ou codes reçus par SMS. Personne ne doit te les demander ici."],
  ["Avis liés à une commande", "Seul un acheteur qui a vraiment commandé peut laisser un avis sur cette commande."],
  ["Litiges avec preuves", "En cas de problème, on examine les messages, la commande et les preuves des deux côtés avant de décider."],
  ["Paiements", "Les achats ouvriront avec un prestataire de paiement agréé. Les frais et la commission seront affichés avant chaque commande."],
];

export default function Page() {
  return (
    <div className="wrap max-w-3xl py-12">
      <h1 className="h-display text-4xl">Règles de la plateforme</h1>
      <p className="mt-3 text-mute">Ces règles protègent les acheteurs et les vendeurs honnêtes. En utilisant PlayMarket, tu les acceptes.</p>
      <ol className="mt-8 space-y-3">
        {RULES.map(([t, d]) => (
          <li key={t} className="card p-5">
            <h2 className="font-display text-base font-bold">{t}</h2>
            <p className="mt-1.5 text-mute">{d}</p>
          </li>
        ))}
      </ol>
      <p className="mt-8 rounded-2xl border border-line bg-ink-2 p-5 text-sm text-mute">
        PlayMarket ne peut pas promettre une protection absolue contre les arnaques. On te dit clairement ce qu&apos;on contrôle, et on améliore ces règles au fil de l&apos;ouverture.
      </p>
    </div>
  );
}
