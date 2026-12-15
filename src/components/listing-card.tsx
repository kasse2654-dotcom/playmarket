import Link from "next/link";
import Image from "next/image";
import { fcfa, gameBySlug, imageUrl, KINDS } from "@/lib/constants";
import type { Listing } from "@/lib/types";
import { GameArt } from "./game-art";

export function ListingCard({ l }: { l: Listing }) {
  const g = gameBySlug(l.game);
  const sold = l.status === "sold" || l.status === "reserved";
  return (
    <Link
      href={`/annonce/${l.id}`}
      className="group card flex flex-col overflow-hidden transition hover:-translate-y-1 hover:border-gold/60 focus-visible:outline-3 focus-visible:outline-coral"
    >
      <div className="relative aspect-[5/3] overflow-hidden bg-plum-3">
        {l.images[0] ? (
          <Image src={imageUrl(l.images[0])} alt={l.title} fill sizes="(max-width:640px) 100vw, 320px" className="object-cover transition group-hover:scale-105" />
        ) : (
          <GameArt game={l.game} title={l.title} />
        )}
        <span className="absolute left-3 top-3 rounded-full px-2.5 py-1 text-xs font-semibold text-plum" style={{ background: g?.color }}>
          {g?.name}
        </span>
        {sold && (
          <span className="absolute right-3 top-3 rounded-full bg-night/85 px-2.5 py-1 text-xs font-semibold">
            {l.status === "sold" ? "Vendu" : "Réservé"}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="text-xs text-mute">{KINDS[l.kind]}{l.level ? ` · ${l.level}` : ""}</div>
        <h3 className="font-display text-lg font-bold leading-tight">{l.title}</h3>
        {l.highlights.length > 0 && (
          <ul className="flex flex-wrap gap-1.5">
            {l.highlights.slice(0, 3).map((h) => (
              <li key={h} className="rounded-md bg-white/6 px-2 py-0.5 text-xs text-mute">{h}</li>
            ))}
          </ul>
        )}
        <div className="mt-auto flex items-end justify-between gap-2 pt-3">
          <span className="font-display text-xl font-bold text-gold">{fcfa(l.price)}</span>
          {l.seller?.seller_status === "verified" && (
            <span className="flex items-center gap-1 text-xs text-mint">
              <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2l2.6 2.3 3.4-.4.9 3.3 3 1.7-1.3 3.1 1.3 3.1-3 1.7-.9 3.3-3.4-.4L12 22l-2.6-2.3-3.4.4-.9-3.3-3-1.7L3.4 12 2.1 8.9l3-1.7.9-3.3 3.4.4z"/><path d="M8 12.5l2.7 2.6L16 9.8" stroke="#1c0d29" strokeWidth="2.2" fill="none"/></svg>
              Vérifié
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
