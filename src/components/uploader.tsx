"use client";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Props = { bucket: "listing-images" | "id-docs"; name: string; userId: string; max?: number; label: string; hint?: string };

// Envoie les photos directement à Supabase Storage et garde leurs chemins dans le formulaire.
export function Uploader({ bucket, name, userId, max = 6, label, hint }: Props) {
  const [paths, setPaths] = useState<{ path: string; preview: string }[]>([]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    setErr("");
    setBusy(true);
    const supabase = createClient();
    const next = [...paths];
    for (const f of Array.from(files).slice(0, max - paths.length)) {
      if (!f.type.startsWith("image/")) { setErr("Seulement des images (JPG, PNG, WebP)."); continue; }
      if (f.size > 5 * 1024 * 1024) { setErr("Chaque image doit faire moins de 5 Mo."); continue; }
      const ext = (f.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
      const path = `${userId}/${crypto.randomUUID()}.${ext}`;
      const { error } = await supabase.storage.from(bucket).upload(path, f, { contentType: f.type });
      if (error) { setErr("Envoi impossible. Réessaie."); continue; }
      next.push({ path, preview: URL.createObjectURL(f) });
    }
    setPaths(next);
    setBusy(false);
  }

  return (
    <div>
      <span className="label">{label}</span>
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
        {paths.map((p, i) => (
          <div key={p.path} className="relative aspect-square overflow-hidden rounded-xl bg-plum-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.preview} alt="" className="size-full object-cover" />
            <button type="button" onClick={() => setPaths(paths.filter((_, j) => j !== i))}
              className="absolute right-1 top-1 grid size-7 place-items-center rounded-full bg-night/80 text-sm" aria-label="Retirer">×</button>
            <input type="hidden" name={name} value={p.path} />
          </div>
        ))}
        {paths.length < max && (
          <label className="grid aspect-square cursor-pointer place-items-center rounded-xl border-2 border-dashed border-line text-center text-sm text-mute hover:border-gold hover:text-gold">
            <span>{busy ? "Envoi…" : "+ Ajouter"}</span>
            <input type="file" accept="image/*" multiple={max > 1} className="sr-only" onChange={(e) => onFiles(e.target.files)} disabled={busy} />
          </label>
        )}
      </div>
      {hint && <p className="mt-2 text-xs text-mute">{hint}</p>}
      {err && <p className="mt-2 text-sm text-coral">{err}</p>}
    </div>
  );
}
