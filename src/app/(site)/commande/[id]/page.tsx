import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Chat } from "@/components/chat";
import { payWith221, payWithWave } from "@/app/actions";
import { ActionButton, DisputeForm, ReviewForm } from "@/components/order-actions";
import { SubmitButton } from "@/components/submit-button";
import { getCheckout, WAVE_READY } from "@/lib/wave";
import { getPayment, methodOf, PAY221_RAILS, PAY221_READY, paidFor, REF_PREFIX } from "@/lib/pay221";
import { StatusBadge } from "@/components/status-badge";
import { requireMe } from "@/lib/auth";
import { COMMON_CHECKLIST, GAME_CHECKLIST } from "@/lib/checklists";
import { fcfa, gameBySlug, isPast, ORDER_STEPS } from "@/lib/constants";
import { sql } from "@/lib/db";
import type { Order } from "@/lib/types";

export const metadata: Metadata = { title: "Commande" };

const STEP_LABEL: Record<string, string> = {
  awaiting_payment: "Paiement", paid: "Argent bloqué", delivered: "Accès livrés", secured: "Garantie", completed: "Terminé",
};

function stepIndex(status: string) {
  if (status === "payment_sent") return 0;
  const i = ORDER_STEPS.indexOf(status as (typeof ORDER_STEPS)[number]);
  return i;
}

const fmt = (d: string | null) =>
  d ? new Date(d).toLocaleString("fr-FR", { timeZone: "Africa/Dakar", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }) : "";

export default async function Page({ params, searchParams }: PageProps<"/commande/[id]">) {
  const { id } = await params;
  const sp = await searchParams;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const me = await requireMe(`/commande/${id}`);
  const [row] = await sql`
    select o.*, l.title, l.game, b.username as buyer_username, b.phone as buyer_phone,
      s.username as seller_username, s.phone as seller_phone
    from orders o join listings l on l.id = o.listing_id
    join users b on b.id = o.buyer_id join users s on s.id = o.seller_id
    where o.id = ${id}`;
  if (!row) notFound();
  const o = {
    ...row,
    listing: { id: row.listing_id, title: row.title, game: row.game, images: [] },
    buyer: { username: row.buyer_username, phone: row.buyer_phone },
    seller: { username: row.seller_username, phone: row.seller_phone },
  } as unknown as Order;
  if (o.buyer_id !== me.id && o.seller_id !== me.id && me.role !== "admin") notFound();
  // Retour de Wave : on vérifie directement le paiement, au cas où le webhook n'est pas encore arrivé.
  if (sp.paiement === "ok" && o.status === "awaiting_payment" && o.payment_ref?.startsWith("cos-") && WAVE_READY) {
    try {
      const w = await getCheckout(o.payment_ref);
      if (w.payment_status === "succeeded" && w.client_reference === o.id && w.currency === "XOF") {
        const [r] = await sql`select wave_mark_paid(${o.id}, ${w.id}, ${Number(w.amount)}) as ok`;
        if (r?.ok) { o.status = "paid"; o.paid_at = new Date().toISOString(); }
      }
    } catch {}
  }
  // Retour de 221 Pay : même vérification directe.
  if (sp.paiement === "retour" && o.status === "awaiting_payment" && o.payment_ref?.startsWith(REF_PREFIX) && PAY221_READY) {
    try {
      const p = await getPayment(o.payment_ref.slice(REF_PREFIX.length));
      if (paidFor(p, o.id)) {
        const [r] = await sql`select pay_mark_paid(${o.id}, ${methodOf(p.rail)}, ${REF_PREFIX + p.id}, ${Number(p.amount)}) as ok`;
        if (r?.ok) { o.status = "paid"; o.paid_at = new Date().toISOString(); }
      }
    } catch {}
  }
  const [msgs, reviews] = await Promise.all([
    sql`select id::int, sender_id, body, created_at from messages where order_id = ${id} order by id`,
    sql`select rating from reviews where order_id = ${id}`,
  ]);
  const review = reviews[0] as { rating: number } | undefined;
  const isBuyer = me.id === o.buyer_id;
  const isSeller = me.id === o.seller_id;
  const isAdmin = me.role === "admin";
  const game = o.listing?.game ?? "";
  const idx = stepIndex(o.status);
  const closed = ["completed", "refunded", "cancelled"].includes(o.status);
  const names = { [o.buyer_id]: `${o.buyer?.username} (acheteur)`, [o.seller_id]: `${o.seller?.username} (vendeur)` };
  const guaranteeOver = isPast(o.guarantee_ends_at);

  return (
    <div className="wrap py-10">
      <Link href={isAdmin && !isBuyer && !isSeller ? "/admin" : "/mon-compte"} className="text-sm text-mute hover:text-fg">← Retour</Link>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <h1 className="h-display text-3xl sm:text-4xl">Commande #{o.number}</h1>
        <StatusBadge status={o.status} />
      </div>
      <p className="mt-2 text-mute">
        <Link href={`/annonce/${o.listing_id}`} className="text-fg hover:text-brand">{o.listing?.title}</Link> · {gameBySlug(game)?.name} · {fcfa(o.amount)}
      </p>

      {idx >= 0 && (
        <ol className="mt-8 grid grid-cols-5 gap-1.5" aria-label="Étapes">
          {ORDER_STEPS.map((s, i) => (
            <li key={s} className="space-y-2">
              <div className={`h-2 rounded-full ${i < idx || o.status === "completed" ? "bg-mint" : i === idx ? "bg-brand" : "bg-white/10"}`} />
              <p className={`text-xs sm:text-sm ${i <= idx ? "text-fg" : "text-mute"}`}>{STEP_LABEL[s]}</p>
            </li>
          ))}
        </ol>
      )}

      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="space-y-6">
          {/* ===== Ce que je dois faire ===== */}
          <section className="card p-6">
            <h2 className="font-display text-xl font-bold">À faire maintenant</h2>
            <div className="mt-4 space-y-4">
              {o.status === "awaiting_payment" && isBuyer && (
                <>
                  <p>Paie <b className="text-brand">{fcfa(o.amount)}</b> avec {PAY221_READY ? "Wave ou Orange Money" : "Wave"}. L&apos;argent est gardé par PlayMarket, pas envoyé au vendeur, et ta commande se met à jour toute seule.</p>
                  {sp.paiement === "erreur" && <p role="alert" className="rounded-xl bg-coral/15 px-4 py-3 text-sm text-coral">Le paiement n&apos;a pas abouti. Tu peux réessayer.</p>}
                  {sp.paiement === "numero" && <p role="alert" className="rounded-xl bg-coral/15 px-4 py-3 text-sm text-coral">Choisis Wave ou Orange Money et entre un numéro sénégalais valide, par exemple 77 123 45 67.</p>}
                  {sp.paiement === "indisponible" && <p role="alert" className="rounded-xl bg-coral/15 px-4 py-3 text-sm text-coral">Le service de paiement ne répond pas pour le moment. Réessaie dans quelques minutes.</p>}
                  {(sp.paiement === "ok" || sp.paiement === "retour") && <p role="status" className="rounded-xl bg-brand/15 px-4 py-3 text-sm text-brand-3">Paiement en cours de confirmation. Actualise la page dans un instant. Si tu as abandonné, tu peux payer à nouveau.</p>}
                  {PAY221_READY ? (
                    <form action={payWith221} className="space-y-4">
                      <input type="hidden" name="order" value={o.id} />
                      <fieldset className="grid gap-3 sm:grid-cols-2">
                        <legend className="mb-2 text-sm text-mute">Payer avec</legend>
                        {Object.entries(PAY221_RAILS).map(([rail, label], i) => (
                          <label key={rail} className="flex cursor-pointer items-center gap-3 rounded-2xl border border-white/10 px-4 py-3 has-[:checked]:border-brand has-[:checked]:bg-brand/10">
                            <input type="radio" name="rail" value={rail} defaultChecked={i === 0} className="accent-[var(--color-brand)]" />
                            <span className="font-semibold">{label}</span>
                          </label>
                        ))}
                      </fieldset>
                      <label className="block">
                        <span className="label">Ton numéro qui va payer</span>
                        <input name="phone" type="tel" inputMode="tel" required defaultValue={o.buyer?.phone ?? ""} placeholder="77 123 45 67" className="field" />
                      </label>
                      <SubmitButton className="btn-brand min-h-13 w-full sm:w-auto" pendingText="Ouverture du paiement…">Payer {fcfa(o.amount)}</SubmitButton>
                    </form>
                  ) : WAVE_READY ? (
                    <form action={payWithWave}>
                      <input type="hidden" name="order" value={o.id} />
                      <SubmitButton className="btn min-h-13 w-full rounded-full bg-[#1dc4ff] px-6 font-semibold text-[#0b0b0d] hover:brightness-110 sm:w-auto" pendingText="Ouverture de Wave…">Payer {fcfa(o.amount)} avec Wave</SubmitButton>
                    </form>
                  ) : (
                    <p className="text-mute">Le paiement en ligne n&apos;est pas encore activé.</p>
                  )}
                  <p className="text-sm text-mute">Ne paie jamais le vendeur directement, ni par un autre moyen.</p>
                  <ActionButton order={o.id} action="cancel" className="btn-ghost btn-sm" confirm="Annuler cette commande ? L'annonce redeviendra disponible.">Annuler la commande</ActionButton>
                </>
              )}
              {o.status === "awaiting_payment" && !isBuyer && <p className="text-mute">L&apos;acheteur doit payer PlayMarket. Ne livre rien pour l&apos;instant.</p>}

              {o.status === "payment_sent" && (
                <p className="text-mute">
                  Paiement déclaré{o.payment_method ? <> par {o.payment_method === "wave" ? "Wave" : "Orange Money"}</> : null}{o.payment_ref ? <>, réf. <b className="text-fg">{o.payment_ref}</b></> : null}.
                  L&apos;équipe vérifie qu&apos;il est bien arrivé. {isSeller && "Ne livre rien avant la confirmation."}
                </p>
              )}

              {o.status === "paid" && isSeller && (
                <>
                  <p>Le paiement est bloqué chez PlayMarket. <b>Envoie les accès du compte dans le chat</b> (e-mail, mot de passe, liaisons), puis clique sur le bouton.</p>
                  <p className="text-sm text-mute">Tu as 24 h. Tu recevras {fcfa(o.amount - o.commission)} après la garantie.</p>
                  <ActionButton order={o.id} action="deliver" confirm="Tu as bien envoyé tous les accès dans le chat ?">J&apos;ai livré les accès</ActionButton>
                </>
              )}
              {o.status === "paid" && isBuyer && <p>Ton argent est bloqué en sécurité. Le vendeur doit t&apos;envoyer les accès dans le chat sous 24 h.</p>}

              {o.status === "delivered" && isBuyer && (
                <>
                  <p>Les accès sont dans le chat. <b>Sécurise le compte maintenant</b> :</p>
                  <ul className="space-y-2">
                    {COMMON_CHECKLIST.map((c) => (
                      <li key={c}>
                        <label className="flex cursor-pointer gap-3"><input type="checkbox" className="mt-1 size-5 accent-[#7c3aed]" /> <span>{c}</span></label>
                      </li>
                    ))}
                  </ul>
                  {GAME_CHECKLIST[game] && <p className="rounded-xl bg-brand/10 p-3 text-sm"><b>{gameBySlug(game)?.name} :</b> {GAME_CHECKLIST[game]}</p>}
                  <ActionButton order={o.id} action="secure" confirm="Le compte est à toi et sécurisé ? La garantie de 48 h commence maintenant.">J&apos;ai sécurisé le compte</ActionButton>
                </>
              )}
              {o.status === "delivered" && !isBuyer && <p className="text-mute">L&apos;acheteur sécurise le compte. La garantie de 48 h commencera ensuite.</p>}

              {o.status === "secured" && (
                <p>
                  Garantie jusqu&apos;au <b className="text-brand">{fmt(o.guarantee_ends_at)}</b>.{" "}
                  {isBuyer ? "Si quelqu'un essaie de reprendre le compte, signale-le tout de suite." : "Le paiement du vendeur suit la fin de la garantie."}
                </p>
              )}

              {o.status === "dispute" && (
                <p>Litige ouvert : <i className="text-mute">« {o.dispute_reason} »</i>. L&apos;argent reste bloqué. L&apos;équipe regarde les preuves du chat et vous répond ici.</p>
              )}

              {o.status === "completed" && (
                <>
                  <p className="text-mint">Vente terminée le {fmt(o.closed_at)}. {isSeller && `Ton paiement de ${fcfa(o.amount - o.commission)} est envoyé sur ton numéro.`}</p>
                  {isBuyer && !review && <ReviewForm order={o.id} seller={o.seller_id} />}
                  {isBuyer && review && <p className="text-mute">Merci pour ton avis ({review.rating}/5).</p>}
                </>
              )}
              {o.status === "refunded" && <p>Commande remboursée à l&apos;acheteur le {fmt(o.closed_at)}.</p>}
              {o.status === "cancelled" && <p className="text-mute">Commande annulée.</p>}

              {(isBuyer || isSeller) && ["paid", "delivered", "secured"].includes(o.status) && <DisputeForm order={o.id} />}
            </div>
          </section>

          {/* ===== Admin ===== */}
          {isAdmin && !closed && (
            <section className="rounded-2xl border-2 border-brand/50 p-6">
              <h2 className="font-display text-xl font-bold text-brand">Admin</h2>
              <p className="mt-2 text-sm text-mute">
                Acheteur : {o.buyer?.username} ({o.buyer?.phone ?? "pas de numéro"}) · Vendeur : {o.seller?.username} ({o.seller?.phone ?? "pas de numéro"})
                <br />Montant {fcfa(o.amount)} · Commission {fcfa(o.commission)} · À payer au vendeur <b className="text-fg">{fcfa(o.amount - o.commission)}</b>
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                {["awaiting_payment", "payment_sent"].includes(o.status) && (
                  <ActionButton order={o.id} action="confirm" confirm={`Tu as vu ${fcfa(o.amount)} arriver sur ton compte (réf. ${o.payment_ref ?? "?"}) ?`}>Confirmer le paiement</ActionButton>
                )}
                {(o.status === "dispute" || (o.status === "secured" && guaranteeOver)) && (
                  <ActionButton order={o.id} action="complete" confirm={`Envoie d'abord ${fcfa(o.amount - o.commission)} au vendeur, puis confirme.`}>Vendeur payé, terminer</ActionButton>
                )}
                {o.status !== "awaiting_payment" && (
                  <ActionButton order={o.id} action="refund" className="btn-coral" confirm={`Rembourse d'abord ${fcfa(o.amount)} à l'acheteur, puis confirme.`}>Rembourser l&apos;acheteur</ActionButton>
                )}
                {o.status === "awaiting_payment" && (
                  <ActionButton order={o.id} action="cancel" className="btn-ghost" confirm="Annuler cette commande ?">Annuler</ActionButton>
                )}
              </div>
            </section>
          )}
        </div>

        <Chat orderId={o.id} me={me.id} names={names} initial={msgs as never} open={!closed} status={o.status} />
      </div>
    </div>
  );
}
