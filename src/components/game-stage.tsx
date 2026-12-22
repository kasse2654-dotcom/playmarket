"use client";
import { useEffect, useRef } from "react";

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ease = (t: number) => 1 - (1 - t) ** 3;

// Les cartes de jeux en 3D.
// Ordinateur : les cartes sont couchées en éventail et se redressent pendant que la section monte dans l'écran.
// Téléphone : défilement horizontal en « coverflow », la carte au centre est droite, les autres pivotent.
// Rien n'est caché : à l'arrêt, chaque carte reste lisible. Désactivé si l'utilisateur réduit les animations.
export function GameStage({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const ul = ref.current;
    if (!ul || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cards = [...ul.children] as HTMLElement[];
    const wide = matchMedia("(min-width: 640px)");
    let raf = 0;
    let last = "";

    const render = () => {
      raf = 0;
      if (wide.matches) {
        const r = ul.getBoundingClientRect();
        const vh = innerHeight;
        if (r.bottom < 0 || r.top > vh) return;
        // 0 quand le haut des cartes entre par le bas, 1 quand elles atteignent le tiers haut de l'écran.
        const p = clamp((vh - r.top) / (vh * 0.75));
        const key = p.toFixed(3);
        if (key === last) return;
        last = key;
        const n = cards.length;
        cards.forEach((c, i) => {
          const k = ease(clamp(p * 1.35 - i * 0.09));
          const side = i - (n - 1) / 2;
          const rx = (1 - k) * 42;
          const ry = (1 - k) * side * -9;
          const ty = (1 - k) * 90;
          const tz = (1 - k) * -160;
          c.style.transform = `translate3d(0, ${ty}px, ${tz}px) rotateX(${rx}deg) rotateY(${ry}deg)`;
          c.style.opacity = String(0.55 + k * 0.45);
          c.style.setProperty("--depth", String(1 - k));
        });
      } else {
        const r = ul.getBoundingClientRect();
        const mid = r.left + r.width / 2;
        cards.forEach((c) => {
          const cr = c.getBoundingClientRect();
          const off = Math.max(-1.4, Math.min(1.4, (cr.left + cr.width / 2 - mid) / cr.width));
          const a = Math.abs(off);
          c.style.transform = `translate3d(0, 0, ${-a * 90}px) rotateY(${off * -24}deg)`;
          c.style.opacity = String(1 - Math.min(a, 1) * 0.35);
          c.style.setProperty("--depth", String(Math.min(a, 1)));
        });
      }
    };
    const ask = () => { if (!raf) raf = requestAnimationFrame(render); };
    const reset = () => {
      last = "";
      cards.forEach((c) => { c.style.transform = ""; c.style.opacity = ""; });
      ask();
    };

    ask();
    addEventListener("scroll", ask, { passive: true });
    addEventListener("resize", ask);
    ul.addEventListener("scroll", ask, { passive: true });
    wide.addEventListener("change", reset);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("scroll", ask);
      removeEventListener("resize", ask);
      ul.removeEventListener("scroll", ask);
      wide.removeEventListener("change", reset);
      cards.forEach((c) => { c.style.transform = ""; c.style.opacity = ""; c.style.removeProperty("--depth"); });
    };
  }, []);

  return (
    <ul ref={ref} className={`game-stage ${className}`}>
      {children}
    </ul>
  );
}
