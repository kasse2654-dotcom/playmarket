import Link from "next/link";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/" className={`flex items-center gap-2.5 text-[17px] font-extrabold tracking-[-0.02em] [font-stretch:118%] ${className}`}>
      <svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true">
        <rect width="30" height="30" rx="7" fill="#7c3aed" />
        <path d="M10 8h7a5.5 5.5 0 0 1 0 11h-3.5v4H10z" fill="#fff" />
        <circle cx="16.6" cy="13.5" r="2.2" fill="#7c3aed" />
      </svg>
      <span>PlayMarket</span>
    </Link>
  );
}
