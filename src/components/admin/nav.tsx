"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const ITEMS = [
  { href: "/admin", label: "Tableau de bord", icon: "M4 13h6V4H4zM14 20h6v-9h-6zM14 4v4h6V4zM4 20h6v-4H4z" },
  { href: "/admin/annonces", label: "Annonces", icon: "M4 5h16v14H4z M4 9h16 M8 13h5" },
  { href: "/admin/vendeurs", label: "Vendeurs", icon: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z M8.5 12l2.5 2.5 4.5-5" },
  { href: "/admin/signalements", label: "Signalements", icon: "M5 21V4 M5 4h11l-2 4 2 4H5" },
  { href: "/admin/jeux", label: "Jeux", icon: "M6 9h12a3 3 0 0 1 3 3l-1 5a2 2 0 0 1-3.5 1L15 16H9l-1.5 2A2 2 0 0 1 4 17l-1-5a3 3 0 0 1 3-3z M8 12v2 M7 13h2" },
  { href: "/admin/commandes", label: "Commandes et litiges", icon: "M6 6h15l-1.5 9h-12z M6 6L5 3H2 M9 20a1 1 0 1 0 0-2 1 1 0 0 0 0 2zM18 20a1 1 0 1 0 0-2 1 1 0 0 0 0 2z" },
  { href: "/admin/utilisateurs", label: "Utilisateurs", icon: "M16 19v-1a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1 M9 10a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z M22 19v-1a4 4 0 0 0-3-3.9 M16 3.1a3.5 3.5 0 0 1 0 6.8" },
  { href: "/admin/journal", label: "Journal", icon: "M5 4h11l3 3v13H5z M9 10h6 M9 14h6 M9 18h3" },
];

export function AdminNav({ counts }: { counts: Record<string, number> }) {
  const path = usePathname();
  return (
    <nav aria-label="Administration" className="flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">
      {ITEMS.map((it) => {
        const active = it.href === "/admin" ? path === "/admin" : path.startsWith(it.href);
        const n = counts[it.href] ?? 0;
        return (
          <Link
            key={it.href}
            href={it.href}
            aria-current={active ? "page" : undefined}
            className={`group relative flex shrink-0 items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm transition ${
              active ? "bg-white/12 text-fg shadow-[inset_0_1px_0_#ffffff26,inset_0_0_0_1px_#ffffff14]" : "text-mute hover:bg-white/6 hover:text-fg"
            }`}
          >
            {active && <span className="absolute -left-3 top-1/2 hidden h-5 w-1 -translate-y-1/2 rounded-full bg-brand-3 shadow-[0_0_12px_#c084fc] lg:block" />}
            <svg viewBox="0 0 24 24" className={`size-[18px] ${active ? "text-brand-3" : ""}`} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={it.icon} /></svg>
            <span className="whitespace-nowrap">{it.label}</span>
            {n > 0 && <span className="ml-auto rounded-full bg-brand px-2 py-0.5 text-[11px] font-semibold text-white">{n}</span>}
          </Link>
        );
      })}
    </nav>
  );
}
