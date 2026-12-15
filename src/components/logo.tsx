import Link from "next/link";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/" className={`flex items-center gap-2 font-display text-2xl font-bold ${className}`}>
      <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true">
        <rect width="32" height="32" rx="9" fill="#ffc93c" />
        <path d="M10 9h8a6 6 0 0 1 0 12h-4v4h-4z" fill="#1c0d29" />
        <circle cx="17.5" cy="15" r="2.6" fill="#ffc93c" />
      </svg>
      <span>
        Play<span className="text-gold">Market</span>
      </span>
    </Link>
  );
}
