import Image from "next/image";

// Fond du hero : vidéo de gamer en boucle (muette). La photo s'affiche en attendant, ou si l'utilisateur réduit les animations.
export function HeroMedia() {
  return (
    <div aria-hidden="true" className="absolute inset-0">
      <Image src="/hero-poster.jpg" alt="" fill priority sizes="100vw" className="object-cover object-[70%_40%]" />
      <video className="hero-video absolute inset-0 size-full object-cover object-[70%_40%]" src="/hero-gamers.mp4" poster="/hero-poster.jpg" autoPlay muted loop playsInline preload="auto" />
      <span className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/45 to-transparent" />
      <span className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-ink to-transparent" />
      <span className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-black/60 to-transparent" />
    </div>
  );
}
