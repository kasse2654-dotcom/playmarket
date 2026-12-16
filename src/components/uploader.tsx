"use client";
import { upload } from "@vercel/blob/client";
import { useState } from "react";

// Envoie les captures directement à Vercel Blob et garde leurs liens dans le formulaire.
export function Uploader({ name, userId, max = 6, label, hint }: { name: string; userId: string; max?: number; label: string; hint?: string }) {
  const [urls, setUrls] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    setErr("");
    setBusy(true);
    const next = [...urls];
    for (const f of Array.from(files).slice(0, max - urls.length)) {
      if (!["image/jpeg", "image/png", "image/webp"].includes(f.type)) { setErr("Seulement des images JPG, PNG ou WebP."); continue; }
      if (f.size > 5 * 1024 * 1024) { setErr("Chaque image doit faire moins de 5 Mo."); continue; }
      const ext = f.type === "image/png" ? "png" : f.type === "image/webp" ? "webp" : "jpg";
      try {
        const b = await upload(`annonces/${userId}/capture.${ext}`, f, { access: "public", handleUploadUrl: "/api/upload", contentType: f.type });
        next.push(b.url);
      } catch {
        setErr("Envoi impossible. Réessaie.");
      }
    }
    setUrls(next);
    setBusy(false);
  }

  return (
    <div>
      <span className="label">{label}</span>
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
        {urls.map((u, i) => (
          <div key={u} className="relative aspect-square overflow-hidden rounded-xl bg-ink-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={u} alt="" className="size-full object-cover" />
            <button type="button" onClick={() => setUrls(urls.filter((_, j) => j !== i))}
              className="absolute right-1 top-1 grid size-7 place-items-center rounded-full bg-night/80 text-sm" aria-label="Retirer">×</button>
            <input type="hidden" name={name} value={u} />
          </div>
        ))}
        {urls.length < max && (
          <label className="grid aspect-square cursor-pointer place-items-center rounded-xl border-2 border-dashed border-line text-center text-sm text-mute hover:border-brand hover:text-brand">
            <span>{busy ? "Envoi…" : "+ Ajouter"}</span>
            <input type="file" accept="image/jpeg,image/png,image/webp" multiple className="sr-only" onChange={(e) => onFiles(e.target.files)} disabled={busy} />
          </label>
        )}
      </div>
      {hint && <p className="mt-2 text-xs text-mute">{hint}</p>}
      {err && <p className="mt-2 text-sm text-coral">{err}</p>}
    </div>
  );
}
