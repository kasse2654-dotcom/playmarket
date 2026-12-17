import Link from "next/link";

export function PageHead({ title, sub, children }: { title: string; sub?: string; children?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">{title}</h1>
        {sub && <p className="mt-2 max-w-2xl text-mute">{sub}</p>}
      </div>
      {children}
    </div>
  );
}

export function Panel({ title, action, children, className = "" }: { title?: string; action?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={`glass rounded-[28px] p-5 sm:p-6 ${className}`}>
      {(title || action) && (
        <div className="mb-4 flex items-center justify-between gap-3">
          {title && <h2 className="text-base font-semibold tracking-[-0.02em]">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function Tabs({ base, current, items }: { base: string; current: string; items: { key: string; label: string; count?: number }[] }) {
  return (
    <div className="glass mb-6 inline-flex max-w-full gap-1 overflow-x-auto rounded-full p-1">
      {items.map((t) => {
        const active = t.key === current;
        return (
          <Link
            key={t.key}
            href={t.key ? `${base}?statut=${t.key}` : base}
            className={`flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm transition ${active ? "bg-white text-ink" : "text-mute hover:text-fg"}`}
          >
            {t.label}
            {t.count !== undefined && <span className={`text-xs ${active ? "text-ink/60" : "text-mute/70"}`}>{t.count}</span>}
          </Link>
        );
      })}
    </div>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <p className="rounded-2xl border border-dashed border-white/12 px-4 py-8 text-center text-sm text-mute">{children}</p>;
}

export function Pill({ tone, children }: { tone: "wait" | "ok" | "bad" | "warn" | "mute" | "brand"; children: React.ReactNode }) {
  const c = {
    wait: "bg-amber-400/12 text-amber-300 ring-amber-300/25",
    ok: "bg-mint/12 text-mint ring-mint/25",
    bad: "bg-coral/12 text-coral ring-coral/25",
    warn: "bg-orange-400/12 text-orange-300 ring-orange-300/25",
    mute: "bg-white/6 text-mute ring-white/12",
    brand: "bg-brand/20 text-brand-3 ring-brand-3/30",
  }[tone];
  return <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${c}`}>{children}</span>;
}

export const LISTING_STATUS: Record<string, { label: string; tone: "wait" | "ok" | "bad" | "warn" | "mute" | "brand" }> = {
  pending: { label: "En attente", tone: "wait" },
  active: { label: "Publiée", tone: "ok" },
  reserved: { label: "Réservée", tone: "brand" },
  sold: { label: "Vendue", tone: "mute" },
  hidden: { label: "Masquée", tone: "mute" },
  rejected: { label: "Refusée", tone: "bad" },
};

export const SELLER_STATUS: Record<string, { label: string; tone: "wait" | "ok" | "bad" | "warn" | "mute" | "brand" }> = {
  none: { label: "Acheteur", tone: "mute" },
  pending: { label: "Vérification en cours", tone: "wait" },
  verified: { label: "Identité vérifiée", tone: "ok" },
  banned: { label: "Suspendu", tone: "bad" },
};

export function Avatar({ name, size = "size-9" }: { name: string; size?: string }) {
  return (
    <span className={`grid ${size} shrink-0 place-items-center rounded-full bg-gradient-to-br from-brand-3/80 to-brand text-xs font-semibold ring-1 ring-white/20`}>
      {name.slice(0, 2).toUpperCase()}
    </span>
  );
}

export const dateFr = (d: unknown) =>
  new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(new Date(String(d)));
export const dayFr = (d: unknown) => new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", year: "numeric" }).format(new Date(String(d)));
