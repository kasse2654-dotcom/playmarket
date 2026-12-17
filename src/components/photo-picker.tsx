"use client";
import { useState } from "react";

// Réduit la photo dans le navigateur (1600 px, JPEG) pour rester sous 2 Mo, puis la remet dans le champ.
async function shrink(file: File): Promise<File> {
  if (!file.type.startsWith("image/")) return file;
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas");
    c.width = Math.round(bmp.width * scale);
    c.height = Math.round(bmp.height * scale);
    c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
    const blob = await new Promise<Blob | null>((r) => c.toBlob(r, "image/jpeg", 0.85));
    if (!blob) return file;
    return new File([blob], file.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" });
  } catch {
    return file;
  }
}

export function PhotoPicker({ name, label, hint, capture }: { name: string; label: string; hint: string; capture?: "user" | "environment" }) {
  const [preview, setPreview] = useState<string>();
  const [busy, setBusy] = useState(false);
  async function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    const input = e.currentTarget;
    const f = input.files?.[0];
    if (!f) return setPreview(undefined);
    setBusy(true);
    const small = await shrink(f);
    const dt = new DataTransfer();
    dt.items.add(small);
    input.files = dt.files;
    setPreview((old) => {
      if (old) URL.revokeObjectURL(old);
      return URL.createObjectURL(small);
    });
    setBusy(false);
  }
  return (
    <label className="group relative flex aspect-[16/10] cursor-pointer sm:aspect-[4/3] flex-col items-center justify-center gap-2 overflow-hidden rounded-2xl bg-white/5 p-4 text-center ring-1 ring-white/15 ring-inset transition hover:bg-white/8 focus-within:ring-2 focus-within:ring-brand-3">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {preview && <img src={preview} alt="" className="absolute inset-0 size-full object-cover" />}
      {preview && <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />}
      <span className="relative mt-auto flex flex-col items-center gap-1">
        {!preview && (
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true" className="mb-1 text-brand-3"><path d="M4 8h3l2-3h6l2 3h3v11H4z" /><circle cx="12" cy="13" r="3.5" /></svg>
        )}
        <span className="text-sm font-semibold text-fg">{busy ? "Préparation…" : preview ? `${label} (changer)` : label}</span>
        <span className="text-xs text-mute">{hint}</span>
      </span>
      <input name={name} type="file" accept="image/*" capture={capture} required onChange={onChange} className="absolute inset-0 cursor-pointer opacity-0" />
    </label>
  );
}
