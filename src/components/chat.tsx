"use client";
import { useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Msg = { id: number; sender_id: string; body: string; created_at: string };

export function Chat({ orderId, me, names, initial, open }: {
  orderId: string; me: string; names: Record<string, string>; initial: Msg[]; open: boolean;
}) {
  const [msgs, setMsgs] = useState<Msg[]>(initial);
  const [text, setText] = useState("");
  const [err, setErr] = useState("");
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const supabase = createClient();
    const ch = supabase
      .channel(`order-${orderId}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "messages", filter: `order_id=eq.${orderId}` },
        (p) => setMsgs((m) => (m.some((x) => x.id === (p.new as Msg).id) ? m : [...m, p.new as Msg])))
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [orderId]);

  useEffect(() => { box.current?.scrollTo({ top: box.current.scrollHeight }); }, [msgs]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const body = text.trim();
    if (!body) return;
    setErr("");
    const supabase = createClient();
    const { data, error } = await supabase.from("messages").insert({ order_id: orderId, sender_id: me, body }).select().single();
    if (error) { setErr("Message non envoyé. Réessaie."); return; }
    setText("");
    setMsgs((m) => (m.some((x) => x.id === data.id) ? m : [...m, data as Msg]));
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
              <div className={`max-w-[85%] rounded-2xl px-4 py-2.5 ${mine ? "bg-gold text-plum" : "bg-plum-3"}`}>
                <p className={`text-xs font-semibold ${mine ? "text-plum/70" : "text-gold"}`}>{names[m.sender_id] ?? "PlayMarket"}</p>
                <p className="whitespace-pre-wrap break-words">{m.body}</p>
                <p className={`mt-1 text-[11px] ${mine ? "text-plum/60" : "text-mute"}`}>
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
          <button className="btn-gold" disabled={!text.trim()}>Envoyer</button>
        </form>
      ) : (
        <p className="border-t border-line p-4 text-center text-sm text-mute">Commande fermée : le chat est en lecture seule.</p>
      )}
      {err && <p className="px-4 pb-3 text-sm text-coral">{err}</p>}
    </div>
  );
}
