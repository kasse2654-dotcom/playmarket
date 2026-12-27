import Link from "next/link";

// Informations légales de l'éditeur : à compléter dès que l'immatriculation (NINEA) est obtenue.
export const LEGAL = {
  editor: "[Nom de l'éditeur ou de l'entreprise]",
  status: "[Statut : entrepreneur individuel ou société]",
  ninea: "[NINEA]",
  address: "[Adresse, Dakar, Sénégal]",
  email: "[E-mail de contact]",
  updated: "27 décembre 2026",
};

export function LegalPage({ title, intro, sections }: { title: string; intro: string; sections: { h: string; p: (string | React.ReactNode)[] }[] }) {
  return (
    <div className="wrap max-w-3xl py-12 sm:py-16">
      <h1 className="h-display text-4xl sm:text-5xl">{title}</h1>
      <p className="mt-3 text-sm text-mute">Dernière mise à jour : {LEGAL.updated}</p>
      <p className="mt-6 text-lg text-fg/85">{intro}</p>
      <nav aria-label="Sommaire" className="card mt-8 p-5">
        <ol className="grid gap-1.5 text-sm sm:grid-cols-2">
          {sections.map((s, i) => (
            <li key={s.h}><a href={`#s${i + 1}`} className="text-mute hover:text-fg">{i + 1}. {s.h}</a></li>
          ))}
        </ol>
      </nav>
      <div className="mt-10 space-y-10">
        {sections.map((s, i) => (
          <section key={s.h} id={`s${i + 1}`} className="scroll-mt-28">
            <h2 className="text-xl font-semibold tracking-[-0.02em]">{i + 1}. {s.h}</h2>
            <div className="mt-3 space-y-3 leading-relaxed text-fg/80">
              {s.p.map((x, j) => <p key={j}>{x}</p>)}
            </div>
          </section>
        ))}
      </div>
      <p className="mt-12 text-sm text-mute">
        Voir aussi : <Link href="/conditions" className="text-brand-3 hover:underline">Conditions d&apos;utilisation</Link> · <Link href="/confidentialite" className="text-brand-3 hover:underline">Politique de confidentialité</Link> · <Link href="/regles" className="text-brand-3 hover:underline">Règles de la plateforme</Link>
      </p>
    </div>
  );
}
