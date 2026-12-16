"use client";
import { useRef } from "react";

type Props = React.HTMLAttributes<HTMLElement> & { as?: "div" | "li" | "article"; tilt?: number };

// Panneau en verre : un reflet suit le pointeur, et la carte s'incline légèrement si `tilt` est donné.
export function GlassCard({ as = "div", tilt = 0, className = "", children, ...rest }: Props) {
  const ref = useRef<HTMLElement>(null);
  const Tag = as;
  function move(e: React.PointerEvent) {
    const el = ref.current;
    if (!el || e.pointerType !== "mouse") return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty("--x", `${x * 100}%`);
    el.style.setProperty("--y", `${y * 100}%`);
    el.style.setProperty("--o", "1");
    if (tilt && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.style.setProperty("--rx", `${(0.5 - y) * tilt}deg`);
      el.style.setProperty("--ry", `${(x - 0.5) * tilt}deg`);
    }
  }
  function leave() {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--o", "0");
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  }
  return (
    <Tag
      ref={ref as React.Ref<never>}
      onPointerMove={move}
      onPointerLeave={leave}
      className={`spot ${tilt ? "tilt" : ""} ${className}`}
      {...rest}
    >
      {children}
    </Tag>
  );
}
