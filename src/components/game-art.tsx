import { gameBySlug } from "@/lib/constants";

// Visuel de remplacement quand une annonce n'a pas encore de photo.
export function GameArt({ game, title }: { game: string; title?: string }) {
  const g = gameBySlug(game);
  const c = g?.color ?? "#7c3aed";
  return (
    <svg viewBox="0 0 400 240" className="size-full" role="img" aria-label={title ?? g?.name}>
      <rect width="400" height="240" fill={c} />
      <circle cx="330" cy="40" r="120" fill="#ffffff" opacity=".14" />
      <circle cx="60" cy="230" r="90" fill="#000000" opacity=".12" />
      <path d="M0 190 L120 120 L200 170 L300 90 L400 150 L400 240 L0 240Z" fill="#09090f" opacity=".25" />
      <text x="28" y="78" fontFamily="var(--font-unbounded)" fontWeight="800" fontSize="50" fill="#09090f" opacity=".9">
        {g?.short}
      </text>
      <text x="30" y="110" fontFamily="var(--font-rubik)" fontWeight="500" fontSize="18" fill="#09090f" opacity=".75">
        {g?.name}
      </text>
    </svg>
  );
}
