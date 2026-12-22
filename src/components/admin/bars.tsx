// Histogramme simple (une série) : commandes par jour. Infobulle au survol ou au clavier, tableau pour lecteurs d'écran.
export function Bars({ data }: { data: { day: string; label: string; value: number }[] }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  const ticks = [max, Math.round(max / 2), 0].filter((v, i, a) => a.indexOf(v) === i);
  return (
    <div className="overflow-x-clip">
      <div className="relative flex h-44 gap-3">
        <div className="flex flex-col justify-between text-right text-[11px] tabular-nums text-mute" aria-hidden="true">
          {ticks.map((t) => <span key={t}>{t}</span>)}
        </div>
        <div className="relative flex-1">
          <div className="pointer-events-none absolute inset-0 flex flex-col justify-between" aria-hidden="true">
            {ticks.map((t) => <span key={t} className="border-t border-white/8" />)}
          </div>
          <div className="absolute inset-0 flex items-end gap-[2px]" aria-hidden="true">
            {data.map((d) => (
              <div key={d.day} tabIndex={0} className="group relative flex h-full flex-1 items-end outline-none">
                <div
                  className="w-full rounded-t-[4px] bg-gradient-to-t from-brand to-brand-3 transition group-hover:brightness-125 group-focus-visible:brightness-125"
                  style={{ height: `${(d.value / max) * 100}%`, minHeight: d.value ? 4 : 0 }}
                />
                <div className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 -translate-x-1/2 whitespace-nowrap rounded-xl bg-ink/90 px-3 py-2 text-xs opacity-0 shadow-xl ring-1 ring-white/15 backdrop-blur transition group-hover:opacity-100 group-focus-visible:opacity-100">
                  <p className="text-mute">{d.label}</p>
                  <p className="font-semibold">{d.value} commande{d.value > 1 ? "s" : ""}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="ml-8 mt-2 flex justify-between text-[11px] text-mute" aria-hidden="true">
        <span>{data[0]?.label}</span>
        <span>{data[data.length - 1]?.label}</span>
      </div>
      <table className="sr-only">
        <caption>Commandes par jour</caption>
        <tbody>{data.map((d) => <tr key={d.day}><th>{d.label}</th><td>{d.value}</td></tr>)}</tbody>
      </table>
    </div>
  );
}
