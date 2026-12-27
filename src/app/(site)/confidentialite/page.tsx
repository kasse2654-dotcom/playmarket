import type { Metadata } from "next";
import { LEGAL, LegalPage } from "@/components/legal";

export const metadata: Metadata = { title: "Politique de confidentialité" };

export default function Page() {
  return (
    <LegalPage
      title="Politique de confidentialité"
      intro="Cette page explique quelles données personnelles PlayMarket collecte, pourquoi, combien de temps elles sont gardées et comment exercer tes droits, conformément à la loi sénégalaise n° 2008-12 sur la protection des données à caractère personnel."
      sections={[
        { h: "Responsable du traitement", p: [
          `${LEGAL.editor}, ${LEGAL.address}. Contact pour toute question sur tes données : ${LEGAL.email}.`,
        ] },
        { h: "Les données que nous collectons", p: [
          "À l'inscription : ton pseudo, ton e-mail, ton numéro de téléphone et ton mot de passe (stocké chiffré, jamais en clair).",
          "Si tu deviens vendeur : ton nom complet, une photo de ta pièce d'identité et une photo de toi tenant cette pièce.",
          "Quand tu utilises le site : tes offres et leurs photos, tes commandes, tes messages avec l'autre partie, tes avis et tes signalements.",
          "Techniques : un seul cookie, nécessaire à ta connexion. Nous n'utilisons pas de cookie publicitaire ni de traceur.",
          "À chaque connexion : une empreinte de ton adresse IP et de ton e-mail, pour bloquer les essais de mot de passe en série. Elle ne sert plus après 15 minutes et elle est ensuite effacée.",
        ] },
        { h: "Pourquoi nous les utilisons", p: [
          "Pour créer et gérer ton compte, publier tes offres et faire fonctionner les commandes et la messagerie.",
          "Pour vérifier l'identité des vendeurs et lutter contre la fraude et les arnaques.",
          "Pour traiter les litiges et les signalements, et respecter nos obligations légales.",
          "Nous ne vendons jamais tes données et ne les utilisons pas pour de la publicité.",
        ] },
        { h: "Tes photos d'identité", p: [
          "Elles servent uniquement à vérifier que le vendeur est une vraie personne, identifiable en cas de fraude.",
          "Elles ne sont jamais publiées. Seule l'équipe d'administration de PlayMarket peut les voir, et chaque consultation est enregistrée dans un journal qui ne peut pas être modifié.",
          "Elles sont conservées tant que ton compte vendeur existe, et supprimées si ta vérification est refusée ou si tu fermes ton compte, sauf obligation légale de les garder (par exemple en cas de fraude en cours d'examen).",
          "Nous prévoyons de confier cette vérification à un prestataire spécialisé. Cette page sera mise à jour à ce moment-là.",
        ] },
        { h: "Qui peut voir tes données", p: [
          "Les autres membres voient seulement ton pseudo, ton badge de vérification, tes offres, ta note et les avis reçus. Ton e-mail, ton téléphone et tes pièces d'identité ne sont pas publics.",
          "Nos hébergeurs techniques stockent les données pour notre compte : Vercel (site et photos des offres) et Neon (base de données). Leurs serveurs peuvent être situés hors du Sénégal ; nous les choisissons pour leurs garanties de sécurité.",
          "Quand les paiements ouvriront, le prestataire de paiement recevra les informations nécessaires au paiement.",
          "Nous pouvons transmettre des données aux autorités si la loi l'exige.",
        ] },
        { h: "Combien de temps nous les gardons", p: [
          "Les données du compte : tant que le compte est actif, puis jusqu'à 3 ans après la dernière activité pour pouvoir répondre à un litige.",
          "Les commandes et messages : jusqu'à 5 ans, pour les obligations comptables et la gestion des litiges.",
          "Le journal des actions d'administration : conservé pour garder une trace de chaque décision.",
        ] },
        { h: "Sécurité", p: [
          "Mots de passe chiffrés, connexions sécurisées (HTTPS), accès aux pièces d'identité réservé aux administrateurs et journalisé. Aucun système n'est infaillible : si une fuite touchait tes données, nous te préviendrions.",
        ] },
        { h: "Tes droits", p: [
          `Tu peux demander à consulter, corriger ou supprimer tes données, ou t'opposer à leur utilisation, en écrivant à ${LEGAL.email}. Nous répondons dans un délai d'un mois.`,
          "Si tu estimes que tes droits ne sont pas respectés, tu peux saisir la Commission de protection des données personnelles du Sénégal (CDP).",
        ] },
        { h: "Modifications", p: [
          "Nous pouvons modifier cette politique. La date de mise à jour est indiquée en haut de la page. En cas de changement important, nous te prévenons.",
        ] },
      ]}
    />
  );
}
