import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL, LegalPage } from "@/components/legal";
import { PAYMENTS_OPEN } from "@/lib/constants";

export const metadata: Metadata = { title: "Conditions d'utilisation" };

export default function Page() {
  return (
    <LegalPage
      title="Conditions d'utilisation"
      intro="Ces conditions expliquent comment fonctionne PlayMarket, ce que tu peux y faire et ce que nous faisons de notre côté. En créant un compte, tu les acceptes."
      sections={[
        { h: "Qui édite PlayMarket", p: [
          `PlayMarket est une place de marché en ligne de services et produits gaming, éditée par ${LEGAL.editor}, ${LEGAL.status}, NINEA ${LEGAL.ninea}, ${LEGAL.address}.`,
          `Contact : ${LEGAL.email}, ou le support WhatsApp indiqué en bas de chaque page.`,
        ] },
        { h: "Ce que fait PlayMarket", p: [
          "PlayMarket met en relation des vendeurs (coachs, graphistes, monteurs, organisateurs de tournois, vendeurs de produits gaming…) et des acheteurs. Nous ne sommes pas le vendeur des offres publiées : chaque vendeur est responsable de ce qu'il propose et de ce qu'il livre.",
          "Nous contrôlons l'identité des vendeurs, relisons les offres avant leur publication et examinons les signalements. Ces contrôles réduisent les risques mais ne peuvent pas garantir l'absence totale de fraude.",
        ] },
        { h: "Ton compte", p: [
          "Pour utiliser PlayMarket, tu dois avoir au moins 18 ans, ou l'accord d'un parent ou tuteur, et donner des informations exactes.",
          "Ton compte est personnel. Tu es responsable de ton mot de passe et de ce qui est fait avec ton compte. Préviens-nous immédiatement si tu penses que quelqu'un l'utilise à ta place.",
        ] },
        { h: "Devenir vendeur", p: [
          "Pour vendre, tu dois faire vérifier ton identité : une photo de ta pièce d'identité et une photo de toi la tenant. Ces photos ne sont jamais publiées. La politique de confidentialité explique comment elles sont utilisées et conservées.",
          "Le badge « Identité vérifiée » signifie que ces contrôles ont été faits. Nous pouvons refuser, suspendre ou retirer un compte vendeur en cas de doute, de fraude ou de non-respect des règles.",
        ] },
        { h: "Les offres", p: [
          "Une offre doit être honnête, décrire précisément ce qui est vendu et respecter la loi, les droits des tiers et les règles des éditeurs de jeux.",
          "Sont interdits notamment : la triche, les logiciels de piratage, les comptes ou objets volés, la revente de données personnelles, les contrefaçons et tout contenu illégal ou haineux.",
          "La vente de comptes de jeux est ouverte jeu par jeu par PlayMarket. Les éditeurs de jeux peuvent bannir un compte revendu, même après la vente. L'acheteur en est averti sur chaque offre de compte.",
          "Nous pouvons refuser, masquer ou retirer une offre sans préavis si elle ne respecte pas ces règles.",
        ] },
        { h: "Commandes et paiements", p: [
          PAYMENTS_OPEN
            ? "Les paiements passent par un prestataire de paiement agréé. Le prix, les frais et la commission sont affichés avant chaque commande."
            : "Les achats ne sont pas encore ouverts. Ils ouvriront avec un prestataire de paiement agréé. Le prix, les frais et la commission seront affichés avant chaque commande, et ces conditions seront mises à jour à ce moment-là.",
          "PlayMarket prélève une commission sur chaque vente réussie. Publier une offre est gratuit.",
          "Ne paie jamais un vendeur en dehors de PlayMarket. Une demande de paiement à l'extérieur doit être signalée.",
        ] },
        { h: "Messagerie, livraison et litiges", p: [
          "Les échanges entre acheteur et vendeur se font dans la messagerie de la commande. Ils servent de preuve en cas de litige.",
          "Si la livraison ne correspond pas à l'offre, l'acheteur peut ouvrir un litige. Nous examinons les messages, la commande et les preuves des deux parties avant de décider.",
          "PlayMarket ne te demandera jamais tes mots de passe ou codes de jeu, et personne ne doit te les demander sur la plateforme.",
        ] },
        { h: "Avis et signalements", p: [
          "Seul un acheteur dont la commande est terminée peut laisser un avis. Un avis doit être sincère et respectueux.",
          "Tout membre peut signaler une offre suspecte. Les signalements abusifs peuvent entraîner la suspension du compte.",
        ] },
        { h: "Responsabilité", p: [
          "PlayMarket fournit la plateforme avec soin mais ne garantit pas qu'elle fonctionnera sans interruption ni erreur. Nous ne sommes pas responsables des actions d'un éditeur de jeu (bannissement, suppression d'objets) ni des dommages causés par un membre, sauf faute de notre part.",
        ] },
        { h: "Suspension et fermeture de compte", p: [
          "Tu peux demander la fermeture de ton compte à tout moment via le contact ci-dessus. Nous pouvons suspendre ou fermer un compte qui enfreint ces conditions, en particulier en cas de fraude.",
        ] },
        { h: "Modifications et droit applicable", p: [
          "Nous pouvons modifier ces conditions. La date de mise à jour est indiquée en haut de la page. En cas de changement important, nous te prévenons.",
          "Ces conditions sont soumises au droit sénégalais. En cas de désaccord, nous cherchons d'abord une solution amiable ; à défaut, les tribunaux de Dakar sont compétents.",
          <>Voir aussi les <Link href="/regles" className="text-brand-3 hover:underline">règles de la plateforme</Link>.</>,
        ] },
      ]}
    />
  );
}
