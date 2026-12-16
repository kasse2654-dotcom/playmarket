import { ORDER_STATUS } from "@/lib/constants";

const tones = {
  wait: "bg-brand/15 text-brand",
  ok: "bg-mint/15 text-mint",
  warn: "bg-coral/20 text-coral",
  bad: "bg-white/10 text-mute",
  done: "bg-mint text-ink",
};

export function StatusBadge({ status }: { status: string }) {
  const s = ORDER_STATUS[status] ?? { label: status, tone: "bad" as const };
  return <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${tones[s.tone]}`}>{s.label}</span>;
}
