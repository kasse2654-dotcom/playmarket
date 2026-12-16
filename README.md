# PlayMarket

Place de marché sécurisée (séquestre) de comptes et recharges de jeux mobiles au Sénégal.

- Next.js 16 (App Router) + Tailwind 4
- Neon (Postgres) pour les données, Vercel Blob pour les captures, chat par relecture toutes les 4 s
- Paiement Wave / Orange Money confirmé à la main par l'admin (V1)

## Lancer en local
1. `cp .env.example .env.local` et remplir DATABASE_URL, BLOB_READ_WRITE_TOKEN et les numéros.
2. `npm run migrate` crée les tables (lancé aussi automatiquement à chaque build).
3. `npm install && npm run dev`

## Devenir admin
Mets ton e-mail dans la variable `ADMIN_EMAIL` sur Vercel, puis inscris-toi avec cet e-mail (ou redéploie si tu es déjà inscrit).

## Déroulé d'une vente
awaiting_payment → payment_sent → paid (admin) → delivered (vendeur) → secured (acheteur, 48 h) → completed (admin, vendeur payé).
Litige possible entre paid et secured ; l'admin termine ou rembourse.
