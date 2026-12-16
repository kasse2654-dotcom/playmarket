import Link from "next/link";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/" className={`flex items-center gap-2.5 text-[17px] font-semibold tracking-[-0.03em] ${className}`}>
      <svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true">
        <defs>
          <linearGradient id="pm-logo" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#d8b4fe" />
            <stop offset=".5" stopColor="#8b5cf6" />
            <stop offset="1" stopColor="#5b21b6" />
          </linearGradient>
        </defs>
        <rect width="30" height="30" rx="9" fill="url(#pm-logo)" />
        <rect x=".5" y=".5" width="29" height="29" rx="8.5" fill="none" stroke="#fff" strokeOpacity=".35" />
        <path d="M10 8h7a5.5 5.5 0 0 1 0 11h-3.5v4H10z" fill="#fff" />
        <circle cx="16.6" cy="13.5" r="2.2" fill="#7c3aed" />
      </svg>
      <span>PlayMarket</span>
    </Link>
  );
}
