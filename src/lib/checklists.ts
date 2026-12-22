export const COMMON_CHECKLIST = [
  "Connecte-toi au Gmail (ou Facebook) lié au compte et change le mot de passe",
  "Remplace le numéro et l'e-mail de récupération par les tiens",
  "Déconnecte tous les autres appareils (Sécurité du compte Google ou Facebook)",
  "Active la validation en deux étapes avec ton numéro",
  "Dans le jeu, lie ton propre compte puis retire celui du vendeur",
  "Envoie une capture du profil dans le chat",
];

export const GAME_CHECKLIST: Record<string, string> = {
  "free-fire": "Vérifie toutes les liaisons dans les paramètres du compte (Facebook, Google, VK, X, Apple). Lie ton compte d'abord, retire celui du vendeur ensuite.",
  efootball: "Change l'e-mail et le mot de passe du Konami ID, puis retire le Google ou Apple du vendeur.",
  "fc-mobile": "Change l'e-mail et le mot de passe du compte EA, puis retire le Google, Facebook ou Apple du vendeur.",
  "cod-mobile": "Change l'e-mail et le mot de passe du compte Activision, puis retire les liaisons du vendeur.",
  "pubg-mobile": "Vérifie toutes les liaisons dans les paramètres. Certaines déliaisons ont un délai : attends qu'elles soient faites avant de confirmer.",
};
