"use client";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

type Msg = { id: number; sender_id: string; body: string; created_at: string };

// Chat de la commande : nouveaux messages récupérés toutes les 4 secondes.
export function Chat({ orderId, me, names, initial, open, status }: {
  orderId: string; me: string; names: Record<string, string>; initial: Msg[]; open: boolean; status: string;
}) {
  const [msgs, setMsgs] = useState<Msg[]>(initial);
  const [text, setText] = useState("");
  const [err, setErr] = useState("");
  const [sending, setSending] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const last = useRef(initial.at(-1)?.id ?? 0);
  const router = useRouter();

  useEffect(() => {
    let stop = false;
    const tick = async () => {
      if (document.hidden) return;
      try {
        const r = await fetch(`/api/commande/${orderId}/messages?apres=${last.current}`, { cache: "no-store" });
        if (!r.ok || stop) return;
        const d = (await r.json()) as { messages: Msg[]; status: string };
        if (d.messages.length) {
          last.current = d.messages.at(-1)!.id;
          setMsgs((m) => [...m, ...d.messages.filter((x) => !m.some((y) => y.id === x.id))]);
        }
        if (d.status && d.status !== status) router.refresh();
      } catch {}
    };
    const t = setInterval(tick, 4000);
    return () => { stop = true; clearInterval(t); };
  }, [orderId, status, router]);

  useEffect(() => { box.current?.scrollTo({ top: box.current.scrollHeight }); }, [msgs]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const body = text.trim();
    if (!body || sending) return;
    setErr("");
    setSending(true);
    const r = await fetch(`/api/commande/${orderId}/messages`, {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ body }),
    }).catch(() => null);
    setSending(false);
    if (!r?.ok) { setErr("Message non envoyé. Réessaie."); return; }
    const { message } = (await r.json()) as { message: Msg };
    setText("");
    last.current = Math.max(last.current, message.id);
    setMsgs((m) => (m.some((x) => x.id === message.id) ? m : [...m, message]));
  }

  return (
    <div className="card flex h-[520px] flex-col overflow-hidden">
      <div className="border-b border-line px-5 py-3">
        <h2 className="font-display text-lg font-bold">Chat de la commande</h2>
        <p className="text-xs text-mute">Tout reste ici comme preuve. Ne passe jamais en privé sur WhatsApp.</p>
      </div>
      <div ref={box} className="flex-1 space-y-3 overflow-y-auto p-4">
        {msgs.length === 0 && <p className="py-10 text-center text-sm text-mute">Aucun message pour l&apos;instant.</p>}
        {msgs.map((m) => {
          const mine = m.sender_id === me;
          return (
            <div key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[85%] rounded-2xl px-4 py-2.5 ${mine ? "bg-brand text-white" : "bg-ink-3"}`}>
                <p className={`text-xs font-semibold ${mine ? "text-white/70" : "text-brand"}`}>{names[m.sender_id] ?? "Équipe PlayMarket"}</p>
                <p className="whitespace-pre-wrap break-words">{m.body}</p>
                <p className={`mt-1 text-[11px] ${mine ? "text-white/60" : "text-mute"}`}>
                  {new Date(m.created_at).toLocaleString("fr-FR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}
                </p>
              </div>
            </div>
          );
        })}
      </div>
      {open ? (
        <form onSubmit={send} className="flex gap-2 border-t border-line p-3">
          <label htmlFor="msg" className="sr-only">Message</label>
          <textarea id="msg" rows={1} value={text} onChange={(e) => setText(e.target.value)} maxLength={2000}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(e); } }}
            className="field min-h-12 flex-1 resize-none py-3" placeholder="Écris un message…" />
          <button className="btn-brand" disabled={!text.trim() || sending}>Envoyer</button>
        </form>
      ) : (
        <p className="border-t border-line p-4 text-center text-sm text-mute">Commande fermée : le chat est en lecture seule.</p>
      )}
      {err && <p className="px-4 pb-3 text-sm text-coral">{err}</p>}
    </div>
  );
}
