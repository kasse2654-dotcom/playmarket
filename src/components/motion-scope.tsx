"use client";
import { useEffect } from "react";
import { motionOn } from "@/lib/motion";

// Chef d'orchestre des animations de l'accueil. Ne rend rien.
// [data-scene]    : reçoit la classe « in » tant que l'élément est à l'écran (les dessins jouent, puis se mettent en pause dehors).
// [data-progress] : reçoit --p, de 0 à 1, selon l'avancée du défilement.
// .marquee        : accélère pendant le défilement.
export function MotionScope() {
  useEffect(() => {
    if (!motionOn()) return;
    const io = new IntersectionObserver(
      (list) => list.forEach((e) => e.target.classList.toggle("in", e.isIntersecting)),
      { threshold: 0.35 },
    );
    document.querySelectorAll("[data-scene]").forEach((el) => io.observe(el));

    const bars = [...document.querySelectorAll<HTMLElement>("[data-progress]")];
    const band = document.querySelector(".marquee")?.getAnimations()[0];
    let raf = 0, y = scrollY, rate = 1;
    const tick = () => {
      raf = 0;
      const vh = innerHeight;
      const rects = bars.map((b) => b.getBoundingClientRect());
      rects.forEach((r, i) => {
        if (r.top > vh * 1.2 || r.bottom < -vh * 0.2) return;
        const p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.35)));
        bars[i].style.setProperty("--p", p.toFixed(4));
      });
      const v = Math.abs(scrollY - y);
      y = scrollY;
      rate += (1 + Math.min(v / 8, 5) - rate) * 0.12;
      if (band) band.playbackRate = rate;
      if (rate > 1.02) raf = requestAnimationFrame(tick);
    };
    const ask = () => { if (!raf) raf = requestAnimationFrame(tick); };
    bars.forEach((b) => b.style.setProperty("--p", "0"));
    ask();
    addEventListener("scroll", ask, { passive: true });
    addEventListener("resize", ask);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      removeEventListener("scroll", ask);
      removeEventListener("resize", ask);
      bars.forEach((b) => b.style.removeProperty("--p"));
    };
  }, []);
  return null;
}
