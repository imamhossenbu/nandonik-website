"use client";

import { ImagePlus, Loader2 } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { ContentIcon } from "@/components/home/ContentIcon";
import { Combobox, type ComboOption } from "@/components/ui/Combobox";
import { inputClass } from "@/components/ui/FormField";
import { uploadPhoto } from "@/lib/admin/upload";
import { ICON_NAMES } from "@/lib/content/fields";
import { cn } from "@/lib/utils/cn";
import { edgeColors } from "@/lib/utils/image";

const OTHER = "other";

/** A page picked by name, or any other address written by hand. */
export function LinkInput({ id, label, value, invalid, options, onChange }: { id: string; label: string; value: string; invalid?: boolean; options: ComboOption[]; onChange: (v: string) => void }) {
  const [own, setOwn] = useState(!!value && !options.some((o) => o.value === value));
  return (
    <div className="space-y-2">
      <Combobox id={id} label={label} searchable invalid={invalid} value={own ? OTHER : value} placeholder="পাতা বেছে নিন" searchPlaceholder="পাতা, ক্যাটাগরি বা পণ্য" options={[...options, { value: OTHER, label: "অন্য লিংক লিখব" }]} onChange={(v) => { setOwn(v === OTHER); if (v !== OTHER) onChange(v); }} />
      {own && <input aria-label={`${label}: লিংক`} value={value} onChange={(e) => onChange(e.target.value)} aria-invalid={invalid} placeholder="/shop বা https://…" className={cn(inputClass(false), "font-latin animate-pop")} />}
    </div>
  );
}

export function IconInput({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-1.5">
      {Object.entries(ICON_NAMES).map(([name, text]) => (
        <button key={name} type="button" aria-pressed={value === name} aria-label={text} title={text} onClick={() => onChange(name)} className={cn("grid h-10 w-10 place-items-center rounded-xl transition duration-200 active:scale-95", value === name ? "bg-cta text-white shadow-sm" : "bg-surface text-muted hover:text-ink hover:bg-black/8")}>
          <ContentIcon name={name} className="h-5 w-5" strokeWidth={1.8} />
        </button>
      ))}
    </div>
  );
}

/** One picture, shown wide. `edges` is measured for banners only. */
export function PhotoInput({ label, src, wide, onBusy, onChange }: { label: string; src: string; wide?: boolean; onBusy: (busy: boolean) => void; onChange: (src: string, edges?: [string, string]) => void }) {
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const pick = async (file: File | undefined) => {
    if (!file) return;
    setProblem(null);
    setBusy(true);
    onBusy(true);
    try {
      const { url, photo } = await uploadPhoto(file, wide ? 2400 : 1600);
      onChange(url, wide ? await edgeColors(photo) : undefined);
    } catch (e) {
      setProblem((e as Error).message);
    }
    setBusy(false);
    onBusy(false);
  };
  return (
    <div>
      <label
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => { e.preventDefault(); if (!busy) pick(e.dataTransfer.files[0]); }}
        className={cn("group bg-surface focus-within:ring-gold/40 relative block max-w-md cursor-pointer overflow-hidden rounded-xl focus-within:ring-4", wide ? "aspect-video" : "aspect-[4/3] max-w-72", !src && "border-navy/20 hover:border-cta border-2 border-dashed", busy && "pointer-events-none")}
      >
        {src && <Image src={src} alt="" fill sizes="450px" className="object-cover transition duration-500 group-hover:scale-[1.03]" />}
        <span className={cn("absolute flex items-center gap-2 text-sm font-medium", src ? "text-ink right-2.5 bottom-2.5 rounded-lg bg-white/95 px-3 py-1.5 shadow-sm" : "text-muted group-hover:text-cta inset-0 flex-col justify-center")}>
          {busy ? <><Loader2 className="h-5 w-5 animate-spin" /> আপলোড হচ্ছে…</> : <><ImagePlus className={src ? "h-4 w-4" : "h-7 w-7"} /> {src ? "ছবি বদলান" : "ছবি দিন, বা এখানে টেনে আনুন"}</>}
        </span>
        <input type="file" accept="image/*,.heic,.heif" aria-label={label} disabled={busy} className="sr-only" onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ""; }} />
      </label>
      {problem && <p role="alert" className="mt-2 text-sm text-rose-600">{problem}</p>}
    </div>
  );
}
