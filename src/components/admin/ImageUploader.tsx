"use client";

import { ChevronLeft, ChevronRight, ImagePlus, Loader2, Trash2 } from "lucide-react";
import { useRef, useState } from "react";
import { browserClient } from "@/lib/supabase/browser";
import { cn } from "@/lib/utils/cn";
import { shrinkPhoto } from "@/lib/utils/image";
import { Thumb } from "./Thumb";
import { uuid } from "@/lib/utils/uuid";

/** Shrinks a photo on this device and stores it. The database lets only an admin write there. */
async function upload(file: File): Promise<string> {
  const photo = await shrinkPhoto(file);
  const bucket = browserClient().storage.from("products");
  const name = `${uuid()}.${photo.type === "image/webp" ? "webp" : "jpg"}`;
  const { error } = await bucket.upload(name, photo, { contentType: photo.type, cacheControl: "31536000" });
  if (error) {
    console.error("upload:", error.message);
    throw new Error("ছবি আপলোড হয়নি। ইন্টারনেট দেখে আবার চেষ্টা করুন; তাতেও না হলে আবার লগইন করুন");
  }
  return bucket.getPublicUrl(name).data.publicUrl;
}

interface Props {
  images: string[];
  onChange: (change: (images: string[]) => string[]) => void;
  onBusy?: (busy: boolean) => void;
  max?: number;
  error?: string;
}

/** The first picture is the main one. Drag to reorder, or use the arrows. */
export function ImageUploader({ images, onChange, onBusy, max = 12, error }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [waiting, setWaiting] = useState(0);
  const [problem, setProblem] = useState<string | null>(null);
  const [dragged, setDragged] = useState<number | null>(null);

  const move = (from: number, to: number) =>
    onChange((list) => {
      if (to < 0 || to >= list.length) return list;
      const next = [...list];
      next.splice(to, 0, ...next.splice(from, 1));
      return next;
    });

  const add = async (files: File[]) => {
    const take = files.slice(0, max - images.length);
    if (take.length === 0) return;
    setProblem(take.length < files.length ? `সর্বোচ্চ ${max}টি ছবি রাখা যায়` : null);
    setWaiting(take.length);
    onBusy?.(true);
    // One at a time: phones run out of memory with several large photos open.
    for (const f of take) {
      try {
        const url = await upload(f);
        onChange((list) => [...list, url]);
      } catch (e) {
        setProblem((e as Error).message);
      }
      setWaiting((n) => n - 1);
    }
    onBusy?.(false);
    if (input.current) input.current.value = "";
  };

  const tool = "grid h-7 w-7 place-items-center rounded-lg bg-white/95 text-ink shadow-sm disabled:opacity-30";
  return (
    <div>
      <ul aria-label="ছবি" className="grid grid-cols-3 gap-3 sm:grid-cols-4">
        {images.map((src, i) => (
          <li
            key={src}
            draggable
            onDragStart={() => setDragged(i)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { e.preventDefault(); if (dragged !== null) move(dragged, i); setDragged(null); }}
            onDragEnd={() => setDragged(null)}
            className={cn("relative aspect-square cursor-grab", dragged === i && "opacity-40")}
          >
            <Thumb src={src} className="h-full w-full rounded-xl ring-1 ring-black/5" />
            {i === 0 && max > 1 && <span className="bg-cta absolute top-1.5 left-1.5 rounded-md px-1.5 py-0.5 text-[11px] font-semibold text-white">প্রধান</span>}
            <div className="absolute inset-x-1.5 bottom-1.5 flex justify-between">
              {max > 1 ? (
                <span className="flex gap-1">
                  <button type="button" aria-label={`ছবি ${i + 1} আগে নিন`} disabled={i === 0} onClick={() => move(i, i - 1)} className={tool}><ChevronLeft className="h-4 w-4" /></button>
                  <button type="button" aria-label={`ছবি ${i + 1} পরে নিন`} disabled={i === images.length - 1} onClick={() => move(i, i + 1)} className={tool}><ChevronRight className="h-4 w-4" /></button>
                </span>
              ) : <span />}
              <button type="button" aria-label={`ছবি ${i + 1} সরান`} onClick={() => onChange((list) => list.filter((x) => x !== src))} className={cn(tool, "text-rose-600")}><Trash2 className="h-4 w-4" /></button>
            </div>
          </li>
        ))}
        {images.length < max && (
          <li className="aspect-square">
            <label className={cn("border-navy/20 text-muted hover:border-cta hover:text-cta focus-within:border-cta flex h-full cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed text-center text-xs", waiting > 0 && "pointer-events-none")}>
              {waiting > 0 ? <><Loader2 className="h-6 w-6 animate-spin" /> {waiting}টি বাকি</> : <><ImagePlus className="h-6 w-6" /> ছবি দিন</>}
              <input ref={input} type="file" accept="image/*,.heic,.heif" multiple={max > 1} disabled={waiting > 0} aria-label="ছবি আপলোড" className="sr-only" onChange={(e) => add(Array.from(e.target.files ?? []))} />
            </label>
          </li>
        )}
      </ul>
      {(problem ?? error) && <p role="alert" className="mt-2 text-sm text-rose-600">{problem ?? error}</p>}
    </div>
  );
}
