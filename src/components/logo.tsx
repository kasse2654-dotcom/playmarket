import Link from "next/link";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/" className={`flex items-center gap-2.5 font-display text-xl font-bold tracking-tight ${className}`}>
      <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true">
        <defs>
          <linearGradient id="pm-logo" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#c084fc" />
            <stop offset=".55" stopColor="#7c3aed" />
            <stop offset="1" stopColor="#4c1d95" />
          </linearGradient>
        </defs>
        <path d="M8 0h26v26l-8 8H0V8z" fill="url(#pm-logo)" />
        <path d="M11 9h8.5a6.5 6.5 0 0 1 0 13H15v4h-4z" fill="#fff" />
        <circle cx="19" cy="15.5" r="2.6" fill="#7c3aed" />
      </svg>
      <span>PlayMarket</span>
    </Link>
  );
}
