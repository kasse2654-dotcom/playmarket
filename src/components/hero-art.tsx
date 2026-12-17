import Image from "next/image";
import { GlassCard } from "./glass-card";

// Aperçu de l'interface sous le hero : une « vitrine » en verre qui s'incline avec la souris.
const OFFERS = [
  { cat: "Coaching", title: "Analyse de tes matchs eFootball, 1 h", price: "10 000 XOF", alt: "≈ 15,24 EUR", from: "#3b82f6", to: "#1e1b4b", img: "/games/efootball.jpg", mark: "eF", seller: "Nova", rating: "4,9" },
  { cat: "Design", title: "Logo et bannière pour ton équipe", price: "25 000 XOF", alt: "≈ 38,11 EUR", from: "#d946ef", to: "#3b0764", img: "/games/cod-mobile.jpg", mark: "Ω", seller: "Studio K", rating: "5,0" },
  { cat: "E-sport", title: "Arbitrage de tournoi Free Fire", price: "15 000 XOF", alt: "≈ 22,87 EUR", from: "#f97316", to: "#431407", img: "/games/free-fire.jpg", mark: "FF", seller: "Arena221", rating: "4,8" },
];

export function HeroArt() {
  return (
    <GlassCard
      tilt={5}
      className="stage-in glass-strong mx-auto w-full max-w-[1080px] rounded-[32px] p-3 sm:p-4"
      role="img"
      aria-label="Aperçu de l'interface PlayMarket : des offres de coaching, design et e-sport, avec vendeurs vérifiés et suivi de commande"
    >
      <div className="flex items-center gap-3 px-2 pb-3 pt-1">
        <span className="flex gap-1.5"><i className="size-2.5 rounded-full bg-white/20" /><i className="size-2.5 rounded-full bg-white/20" /><i className="size-2.5 rounded-full bg-white/20" /></span>
        <span className="mx-auto hidden rounded-full bg-white/8 px-4 py-1 text-xs text-mute ring-1 ring-white/10 ring-inset sm:block">Aperçu de l&apos;interface</span>
      </div>

      <div className="grid gap-3 rounded-[24px] bg-black/25 p-3 ring-1 ring-white/10 ring-inset sm:p-4 lg:grid-cols-[180px_minmax(0,1fr)_240px]">
        <div className="hidden flex-col gap-1 text-sm lg:flex">
          {["Toutes les offres", "Coaching", "Design gaming", "Création de contenu", "E-sport", "Produits"].map((c, i) => (
            <span key={c} className={`rounded-xl px-3 py-2 ${i === 0 ? "bg-white/12 text-fg ring-1 ring-white/15 ring-inset" : "text-mute"}`}>{c}</span>
          ))}
          <span className="mt-3 px-3 text-xs text-mute">Devise</span>
          <span className="mx-3 mt-1 flex gap-1 text-xs">
            {["XOF", "EUR", "USD"].map((d, i) => (
              <b key={d} className={`rounded-md px-2 py-1 font-medium ${i === 0 ? "bg-brand text-white" : "bg-white/8 text-mute"}`}>{d}</b>
            ))}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {OFFERS.map((o, i) => (
            <div key={o.title} className={`overflow-hidden rounded-2xl bg-white/6 ring-1 ring-white/10 ring-inset ${i > 0 ? "hidden sm:block" : ""}`}>
              <div className="relative h-24 sm:h-28" style={{ background: `radial-gradient(120% 120% at 0% 0%, ${o.from}, ${o.to})` }}>
                <Image src={o.img} alt="" fill sizes="(max-width:640px) 90vw, 260px" className="object-cover" priority={i === 0} />
                <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                <span className="absolute left-2.5 top-2.5 rounded-full bg-black/35 px-2.5 py-1 text-[11px] font-medium backdrop-blur">{o.cat}</span>
              </div>
              <div className="p-3">
                <p className="text-[13px] font-medium leading-snug">{o.title}</p>
                <p className="mt-2 flex items-center gap-1.5 text-[11px] text-mute">
                  <svg viewBox="0 0 24 24" className="size-3.5 text-mint" fill="currentColor" aria-hidden="true"><path d="M12 2l2.6 2.3 3.4-.4.9 3.3 3 1.7-1.3 3.1 1.3 3.1-3 1.7-.9 3.3-3.4-.4L12 22l-2.6-2.3-3.4.4-.9-3.3-3-1.7L3.4 12 2.1 8.9l3-1.7.9-3.3 3.4.4z" /></svg>
                  {o.seller} · ★ {o.rating}
                </p>
                <p className="mt-2.5 text-[15px] font-semibold tracking-tight">{o.price}</p>
                <p className="text-[11px] text-mute">{o.alt}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="hidden flex-col gap-3 lg:flex">
          <div className="rounded-2xl bg-white/6 p-3 ring-1 ring-white/10 ring-inset">
            <p className="text-xs text-mute">Messagerie</p>
            <div className="mt-2.5 space-y-2 text-[12px]">
              <p className="w-fit max-w-[90%] rounded-2xl rounded-bl-md bg-white/10 px-3 py-2">Tu es dispo samedi pour la séance ?</p>
              <p className="ml-auto w-fit max-w-[90%] rounded-2xl rounded-br-md bg-brand px-3 py-2">Oui, 15 h ça te va ?</p>
            </div>
          </div>
          <div className="rounded-2xl bg-white/6 p-3 ring-1 ring-white/10 ring-inset">
            <p className="text-xs text-mute">Commande PM-1042</p>
            <ol className="mt-2.5 space-y-2 text-[12px]">
              {[["Commande passée", 1], ["Séance planifiée", 1], ["Prestation réalisée", 0]].map(([t, d]) => (
                <li key={String(t)} className="flex items-center gap-2">
                  <span className={`grid size-4 place-items-center rounded-full text-[9px] ${d ? "bg-brand text-white" : "ring-1 ring-white/25"}`}>{d ? "✓" : ""}</span>
                  <span className={d ? "" : "text-mute"}>{t}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </GlassCard>
  );
}
