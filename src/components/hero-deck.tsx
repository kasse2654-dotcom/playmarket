"use client";
import Image from "next/image";
import { useEffect, useRef } from "react";
import { GAMES } from "@/lib/constants";

// Le paquet de cartes de jeux en 3D, dans le hero.
// La 3D est posée en CSS : elle se voit même sans animation.
// Si les animations sont permises, le paquet suit la souris (ordinateur) ou le défilement (téléphone).
const LAYOUT = [
  { x: -58, y: 12, z: -160, r: -11 },
  { x: -29, y: 2, z: -80, r: -5 },
  { x: 0, y: -4, z: 0, r: 0 },
  { x: 29, y: 2, z: 80, r: 5 },
  { x: 58, y: 12, z: 160, r: 11 },
];

export function HeroDeck() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    let tx = 0, ty = 0, cx = 0, cy = 0;
    const loop = () => {
      cx += (tx - cx) * 0.08;
      cy += (ty - cy) * 0.08;
      el.style.setProperty("--mx", cx.toFixed(3));
      el.style.setProperty("--my", cy.toFixed(3));
      raf = Math.abs(tx - cx) + Math.abs(ty - cy) > 0.001 ? requestAnimationFrame(loop) : 0;
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      tx = e.clientX / innerWidth - 0.5;
      ty = e.clientY / innerHeight - 0.5;
      kick();
    };
    const onScroll = () => {
      if (matchMedia("(pointer: fine)").matches) return;
      tx = Math.min(1, scrollY / innerHeight) * 0.6;
      ty = 0;
      kick();
    };
    addEventListener("pointermove", onMove, { passive: true });
    addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("pointermove", onMove);
      removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <div aria-hidden="true" className="deck-scene">
      <div ref={ref} className="deck">
        <div className="deck-floor" />
        {GAMES.map((g, i) => {
          const p = LAYOUT[i];
          return (
            <div
              key={g.slug}
              className="deck-card"
              style={{ "--x": p.x, "--y": p.y, "--z": p.z, "--r": p.r, "--c": g.color } as React.CSSProperties}
            >
              <Image src={g.image} alt="" fill sizes="(max-width:640px) 40vw, 220px" className="object-cover" />
              <span className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
              <span className="absolute inset-x-0 top-0 h-1.5" style={{ background: g.color }} />
              <span className="absolute inset-x-0 bottom-0 p-3 sm:p-4">
                <span className="block text-[11px] text-white/70 sm:text-xs">{g.genre}</span>
                <span className="block text-base font-extrabold leading-tight tracking-[-0.02em] [font-stretch:115%] sm:text-xl">{g.name}</span>
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
