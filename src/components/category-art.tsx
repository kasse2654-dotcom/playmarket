// Petites illustrations au trait pour la mosaïque des catégories.
const S = { fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

// Retard d'un trait, en millisecondes.
const d = (ms: number) => ({ "--d": ms }) as React.CSSProperties;

export function CategoryArt({ slug }: { slug: string }) {
  switch (slug) {
    case "coaching": // tableau tactique
      return (
        <svg viewBox="0 0 320 200" className="h-full w-full" aria-hidden="true">
          <g {...S} opacity=".55">
            <rect x="10" y="10" width="300" height="180" rx="10" />
            <path d="M160 10v180" />
            <circle cx="160" cy="100" r="30" />
            <rect x="10" y="60" width="40" height="80" />
            <rect x="270" y="60" width="40" height="80" />
          </g>
          <g {...S} strokeWidth="2.5">
            <path d="M70 150 C110 120 120 70 170 60" strokeDasharray="2 8" />
            <path className="draw" pathLength={1} style={d(500)} d="M200 140 C230 120 240 100 262 98" />
            <path className="draw" pathLength={1} style={d(1100)} d="M255 92l9 6-10 5" />
          </g>
          {[[70, 150], [170, 60], [200, 140], [110, 90]].map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="8" fill="currentColor" />
          ))}
          {/* le ballon suit la passe */}
          <circle className="runner" r="5" fill="#fff" stroke="#7c3aed" strokeWidth="2" style={{ offsetPath: 'path("M70 150 C110 120 120 70 170 60")' }} />
          {[[240, 60], [235, 150]].map(([x, y]) => (
            <g key={`${x}-${y}`} {...S} strokeWidth="2.5"><path d={`M${x - 7} ${y - 7}l14 14M${x + 7} ${y - 7}l-14 14`} /></g>
          ))}
        </svg>
      );
    case "esport": // tableau de tournoi
      return (
        <svg viewBox="0 0 320 160" className="h-full w-full" aria-hidden="true">
          <g {...S}>
            {[20, 60, 100, 140].map((y) => <rect key={y} x="10" y={y - 12} width="70" height="20" rx="4" opacity=".6" />)}
            {[40, 120].map((y) => <rect key={y} x="120" y={y - 12} width="70" height="20" rx="4" />)}
            <rect className="draw" pathLength={1} style={d(1000)} x="230" y="68" width="80" height="24" rx="5" strokeWidth="2.5" />
            {/* les vainqueurs avancent de tour en tour */}
            {["M80 18h20v20h20", "M80 58h20v-20h20", "M80 98h20v20h20", "M80 138h20v-20h20"].map((p) => <path key={p} className="draw" pathLength={1} d={p} opacity=".7" />)}
            {["M190 38h20v42h20", "M190 118h20v-38h20"].map((p) => <path key={p} className="draw" pathLength={1} style={d(550)} d={p} opacity=".7" />)}
          </g>
          <path className="pop" style={d(1500)} d="M262 74h16v6a8 8 0 0 1-16 0z" fill="currentColor" />
        </svg>
      );
    case "design": // blason d'équipe
      return (
        <svg viewBox="0 0 160 160" className="h-full w-full" aria-hidden="true">
          <g {...S}>
            <path d="M80 18l50 18v38c0 34-22 56-50 68-28-12-50-34-50-68V36z" strokeWidth="2.5" className="draw" pathLength={1} />
            <path d="M80 34l36 13v27c0 24-15 40-36 50-21-10-36-26-36-50V47z" opacity=".5" />
            <path className="draw" pathLength={1} style={d(600)} d="M62 82l12-26 12 18 8-10 10 18" />
          </g>
          <circle cx="132" cy="132" r="5" fill="currentColor" />
          <path d="M120 132h-30" {...S} strokeDasharray="2 6" />
        </svg>
      );
    case "contenu": // timeline de montage
      return (
        <svg viewBox="0 0 160 160" className="h-full w-full" aria-hidden="true">
          <g {...S}>
            <rect x="20" y="22" width="120" height="70" rx="8" strokeWidth="2.5" />
            <path d="M72 44l24 13-24 13z" fill="currentColor" stroke="none" />
            <rect x="20" y="106" width="50" height="12" rx="3" opacity=".7" />
            <rect x="74" y="106" width="66" height="12" rx="3" opacity=".7" />
            <rect x="20" y="124" width="84" height="12" rx="3" opacity=".4" />
            <path className="playhead" d="M92 100v44" strokeWidth="2.5" />
          </g>
        </svg>
      );
    case "produits": // manette
      return (
        <svg viewBox="0 0 320 160" className="h-full w-full" aria-hidden="true">
          <g {...S} strokeWidth="2">
            <path className="draw" pathLength={1} d="M110 50h100c26 0 42 20 46 46l4 26c3 20-22 30-34 14l-16-20h-100l-16 20c-12 16-37 6-34-14l4-26c4-26 20-46 46-46z" />
            <path d="M120 82v24M108 94h24" strokeWidth="2.5" />
            <path d="M150 74h20" opacity=".5" />
          </g>
          {[[200, 84], [216, 98], [184, 98], [200, 112]].map(([x, y], i) => <circle key={`${x}-${y}`} className="press" style={d(i * 350)} cx={x} cy={y} r="5" fill="currentColor" />)}
        </svg>
      );
    default: // étincelle
      return (
        <svg viewBox="0 0 320 160" className="h-full w-full" aria-hidden="true">
          <g {...S}>
            <path d="M160 30v100M110 80h100M125 45l70 70M195 45l-70 70" opacity=".35" />
            <path className="twinkle" d="M160 52l8 20 20 8-20 8-8 20-8-20-20-8 20-8z" fill="currentColor" stroke="none" />
            <circle className="turn" cx="160" cy="80" r="46" opacity=".5" strokeDasharray="3 7" />
          </g>
        </svg>
      );
  }
}
