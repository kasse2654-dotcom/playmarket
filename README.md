# PlayMarket

Une plateforme où des joueurs achètent et vendent des services gaming (coaching, logos, montage), avec un paiement protégé. Pensée pour le Sénégal : prix en FCFA, Wave et Orange Money.

**[Voir le site](https://playmarket-three.vercel.app)** · Projet personnel de [Moussa Kassé](https://moussa-kasse.vercel.app), étudiant en web et multimédia à Dakar.

> **In English:** a gaming services marketplace for Senegal, with escrow-style orders, seller verification, an admin dashboard and mobile money. Built with Next.js, TypeScript and Postgres. Personal project, still in development: purchases are not open yet.

![Page d'accueil de PlayMarket](docs/accueil.jpg)

## Le problème

Entre joueurs, beaucoup d'échanges se font par message privé. L'acheteur paie d'abord et espère recevoir ce qu'il a commandé. PlayMarket garde une trace de chaque étape et ne règle le vendeur qu'à la fin.

## Comment marche une commande

```mermaid
flowchart LR
  A[En attente du paiement] --> B[Payé, argent bloqué]
  B --> C[Livré par le vendeur]
  C --> D[Confirmé par l'acheteur, garantie 48 h]
  D --> E[Terminé, vendeur payé]
  B --> L[Litige]
  C --> L
  D --> L
  L --> E
  L --> R[Remboursé]
```

Ces règles sont écrites dans la base de données (`db/schema.sql`). Chaque fonction vérifie qui agit et à quelle étape se trouve la commande. Un vendeur ne peut donc pas marquer lui-même une commande comme payée.

## Ce qui est fait

- Inscription, connexion et espace personnel
- Vérification d'identité des vendeurs par un administrateur
- Annonces avec photos, recherche et contrôle automatique
- Commandes, chat, litiges et avis liés à de vraies commandes
- Tableau de bord administrateur avec journal des actions

| Offres | Administration |
|---|---|
| ![Liste des offres](docs/annonces.jpg) | ![Tableau de bord](docs/admin.jpg) |

_Captures prises en local avec des données de démonstration._

## Sécurité

- Mots de passe hachés avec bcrypt, sessions dans un cookie `httpOnly`
- Connexion limitée à 5 essais par compte et par adresse IP, sur 15 minutes
- Droits vérifiés côté serveur sur chaque page privée et chaque action
- Signature vérifiée sur les messages des services de paiement
- Clés gardées dans les variables d'environnement, jamais dans le code

## Ce qui n'est pas fini

- Les achats sont fermés : il faut d'abord un prestataire de paiement agréé.
- L'e-mail n'est pas vérifié à l'inscription, et il n'y a pas de « mot de passe oublié ».
- La page de commande affiche encore des consignes prévues pour les comptes de jeux, même pour un service.
- Il n'y a pas encore de tests automatiques.
- Le site est seulement en français. L'anglais et l'espagnol sont prévus.

## Technologies

Next.js 16, React 19, TypeScript, Tailwind CSS 4, Postgres (Neon), Vercel et Vercel Blob.

J'utilise Claude Code, un assistant IA, pour développer ce projet.

## Lancer en local

Il faut Node.js et une base Postgres [Neon](https://neon.com), qui a une offre gratuite.

```bash
npm install
cp .env.example .env.local     # puis remplis DATABASE_URL
node --env-file=.env.local scripts/migrate.mjs   # crée les tables
npm run dev
```

Ouvre ensuite http://localhost:3000.

**Compte administrateur :** mets ton e-mail dans `ADMIN_EMAIL`, puis inscris-toi avec cet e-mail avant d'ouvrir le site au public.

## Où se trouve quoi

| Dossier | Contenu |
|---|---|
| `src/app` | Les pages, l'espace admin et les actions côté serveur |
| `src/components` | Les éléments d'interface |
| `src/lib` | Connexion, base de données, paiement et modération |
| `db/schema.sql` | Les tables et les règles des commandes |
