"use client";
import { useSyncExternalStore } from "react";
import { MOTION_KEY } from "@/lib/motion";

const never = () => () => {};
const read = () => document.documentElement.dataset.motion ?? "off";

// Active ou coupe les animations du site. `onlyOff` : ne s'affiche que si elles sont coupées (réglage Windows, par exemple).
export function MotionToggle({ onlyOff = false, className = "" }: { onlyOff?: boolean; className?: string }) {
  const state = useSyncExternalStore(never, read, () => null);
  if (!state || (onlyOff && state === "on")) return null;
  const next = state === "on" ? "off" : "on";
  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        try { localStorage.setItem(MOTION_KEY, next); } catch { return; }
        location.reload();
      }}
    >
      {next === "on" ? "Activer les animations" : "Couper les animations"}
    </button>
  );
}
