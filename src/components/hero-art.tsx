// Illustration du séquestre : acheteur → coffre PlayMarket → vendeur.
export function HeroArt() {
  return (
    <svg viewBox="0 0 560 440" className="h-auto w-full" role="img" aria-label="L'acheteur paie, l'argent est bloqué dans le coffre PlayMarket, puis le vendeur est payé">
      <defs>
        <linearGradient id="steel" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff5e6" />
          <stop offset="1" stopColor="#d9c7ae" />
        </linearGradient>
      </defs>
      <circle cx="284" cy="250" r="190" fill="#ffc93c" opacity=".08" />
      <ellipse cx="280" cy="410" rx="240" ry="16" fill="#000" opacity=".35" />
      <g transform="translate(26 92) rotate(-7)">
        <rect x="8" y="10" width="136" height="260" rx="24" fill="#000" opacity=".35" />
        <rect width="136" height="260" rx="24" fill="#12081b" />
        <rect x="8" y="10" width="120" height="240" rx="18" fill="#ffc93c" />
        <rect x="8" y="10" width="120" height="96" rx="18" fill="#ffdb7a" />
        <text x="68" y="50" textAnchor="middle" fontFamily="var(--font-chakra)" fontWeight="700" fontSize="15" fill="#1c0d29">Acheteur</text>
        <text x="68" y="82" textAnchor="middle" fontFamily="var(--font-chakra)" fontWeight="700" fontSize="22" fill="#1c0d29">35 000 F</text>
        <rect x="22" y="128" width="92" height="38" rx="11" fill="#1c0d29" />
        <text x="68" y="152" textAnchor="middle" fontFamily="var(--font-rubik)" fontWeight="700" fontSize="13" fill="#ffc93c">Payer</text>
        <rect x="22" y="184" width="92" height="8" rx="4" fill="#1c0d29" opacity=".2" />
        <rect x="22" y="200" width="64" height="8" rx="4" fill="#1c0d29" opacity=".2" />
      </g>
      <g transform="translate(398 92) rotate(7)">
        <rect x="8" y="10" width="136" height="260" rx="24" fill="#000" opacity=".35" />
        <rect width="136" height="260" rx="24" fill="#12081b" />
        <rect x="8" y="10" width="120" height="240" rx="18" fill="#ff4d6d" />
        <rect x="18" y="22" width="100" height="112" rx="13" fill="#ff8099" />
        <circle cx="68" cy="62" r="22" fill="#1c0d29" />
        <path d="M44 120c5-22 43-22 48 0z" fill="#1c0d29" />
        <text x="68" y="160" textAnchor="middle" fontFamily="var(--font-chakra)" fontWeight="700" fontSize="15" fill="#fff">Vendeur</text>
        <text x="68" y="182" textAnchor="middle" fontFamily="var(--font-rubik)" fontSize="12" fill="#fff">Équipe 3 200</text>
        <rect x="22" y="198" width="92" height="30" rx="10" fill="#fff" />
        <text x="68" y="218" textAnchor="middle" fontFamily="var(--font-rubik)" fontWeight="700" fontSize="12" fill="#ff4d6d">Payé à 48 h</text>
      </g>
      <path d="M172 190 C205 168 222 168 236 176" fill="none" stroke="#ffc93c" strokeWidth="5" strokeLinecap="round" strokeDasharray="2 12" />
      <path d="M330 290 C360 312 382 312 404 296" fill="none" stroke="#ff4d6d" strokeWidth="5" strokeLinecap="round" strokeDasharray="2 12" />
      <g className="float">
        <rect x="204" y="168" width="160" height="176" rx="22" fill="#000" opacity=".4" transform="translate(8 12)" />
        <rect x="204" y="168" width="160" height="176" rx="22" fill="url(#steel)" />
        <rect x="218" y="186" width="132" height="144" rx="15" fill="#e6d6bd" />
        <circle cx="284" cy="258" r="44" fill="#1c0d29" />
        <circle cx="284" cy="258" r="31" fill="#ffc93c" />
        <circle cx="284" cy="258" r="10" fill="#1c0d29" />
        <path d="M284 227v-8M284 297v-8M253 258h-8M323 258h-8" stroke="#1c0d29" strokeWidth="5" strokeLinecap="round" />
        <rect x="222" y="140" width="124" height="32" rx="16" fill="#1c0d29" stroke="#ffc93c" strokeWidth="2" />
        <text x="284" y="161" textAnchor="middle" fontFamily="var(--font-chakra)" fontWeight="700" fontSize="14" fill="#ffc93c">Argent bloqué</text>
      </g>
    </svg>
  );
}
