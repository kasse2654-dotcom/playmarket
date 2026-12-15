import type { Metadata } from "next";
import { ListingForm, VerificationForm } from "@/components/sell-forms";
import { requireMe } from "@/lib/auth";

export const metadata: Metadata = { title: "Vendre" };

export default async function Page() {
  const me = await requireMe("/vendre");
  return (
    <div className="wrap max-w-3xl py-10">
      <h1 className="h-display text-4xl">Vendre sur PlayMarket</h1>
      <p className="mt-2 text-mute">Publier est gratuit. Tu paies 8 % de commission seulement quand ta vente réussit.</p>

      <ol className="mt-6 grid gap-2 text-sm sm:grid-cols-3">
        {["Vérifie ton identité", "Publie ton annonce", "Livre et sois payé"].map((t, i) => {
          const done = (i === 0 && me.seller_status !== "none");
          return (
            <li key={t} className={`flex items-center gap-2 rounded-xl px-3 py-2 ${done ? "bg-mint/15 text-mint" : "bg-plum-2"}`}>
              <b className="font-display">{i + 1}.</b> {t}
            </li>
          );
        })}
      </ol>

      <div className="card mt-6 p-6 sm:p-8">
        {me.seller_status === "banned" ? (
          <p className="text-coral">Ton compte vendeur est bloqué. Contacte le support PlayMarket.</p>
        ) : me.seller_status === "none" ? (
          <>
            <h2 className="font-display text-2xl font-bold">Étape 1 : vérifie ton identité</h2>
            <p className="mb-6 mt-2 text-mute">Une seule fois. Les acheteurs voient le badge « Vérifié » sur tes annonces.</p>
            <VerificationForm userId={me.id} />
          </>
        ) : (
          <>
            {me.seller_status === "pending" && (
              <p className="mb-6 rounded-xl bg-gold/15 px-4 py-3 text-sm text-gold">
                Ta pièce d&apos;identité est en vérification. Tu peux déjà préparer ton annonce : elle sera publiée après validation.
              </p>
            )}
            <h2 className="mb-6 font-display text-2xl font-bold">Nouvelle annonce</h2>
            <ListingForm userId={me.id} />
          </>
        )}
      </div>
    </div>
  );
}
