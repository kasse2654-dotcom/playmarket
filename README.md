# PlayMarket

Place de marché sécurisée (séquestre) de comptes et recharges de jeux mobiles au Sénégal.

- Next.js 16 (App Router) + Tailwind 4
- Supabase : comptes, base de données, photos, chat en temps réel
- Paiement Wave / Orange Money confirmé à la main par l'admin (V1)

## Lancer en local
1. `cp .env.example .env.local` et remplir les clés Supabase et les numéros.
2. Appliquer `supabase/migrations/0001_init.sql` sur le projet Supabase.
3. `npm install && npm run dev`

## Devenir admin
Après t'être inscrit sur le site, dans Supabase → SQL Editor :
`update profiles set role = 'admin' where username = 'TON_PSEUDO';`

## Déroulé d'une vente
awaiting_payment → payment_sent → paid (admin) → delivered (vendeur) → secured (acheteur, 48 h) → completed (admin, vendeur payé).
Litige possible entre paid et secured ; l'admin termine ou rembourse.
