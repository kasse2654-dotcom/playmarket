import Image from "next/image";
import { gameBySlug } from "@/lib/constants";

// Visuel du jeu quand une annonce n'a pas encore de photo.
export function GameArt({ game, title }: { game: string; title?: string }) {
  const g = gameBySlug(game);
  if (!g) return <div className="size-full bg-[radial-gradient(120%_120%_at_0%_0%,#7c3aed,#11111b)]" role="img" aria-label={title ?? "Jeu"} />;
  return (
    <div className="relative size-full">
      <Image src={g.image} alt={title ?? g.name} fill sizes="(max-width:640px) 100vw, 360px" className="object-cover transition duration-500 group-hover:scale-105" />
      <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-night/70 via-transparent to-transparent" />
    </div>
  );
}
