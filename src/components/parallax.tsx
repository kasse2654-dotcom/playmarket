"use client";
import { useEffect, useRef } from "react";

// Couche qui glisse plus lentement que la page pendant le défilement, pour donner de la profondeur au hero.
// Seulement en haut de page (tant que la couche est visible). Désactivé si l'utilisateur réduit les animations.
export function Parallax({ speed = 0.3, scale = 0, className = "", children }: { speed?: number; scale?: number; className?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const render = () => {
      raf = 0;
      const y = scrollY;
      if (y > innerHeight * 1.2) return;
      el.style.transform = `translate3d(0, ${y * speed}px, 0) scale(${1 + (y / innerHeight) * scale})`;
    };
    const ask = () => { if (!raf) raf = requestAnimationFrame(render); };
    ask();
    addEventListener("scroll", ask, { passive: true });
    return () => { cancelAnimationFrame(raf); removeEventListener("scroll", ask); el.style.transform = ""; };
  }, [speed, scale]);
  return <div ref={ref} className={className} style={{ willChange: "transform" }}>{children}</div>;
}
