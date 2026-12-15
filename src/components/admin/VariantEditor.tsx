"use client";

import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ColorPicker } from "@/components/ui/ColorPicker";
import { FormField, inputClass } from "@/components/ui/FormField";
import { cn } from "@/lib/utils/cn";
import type { VariantForm } from "@/lib/validation/product";
import { Thumb } from "./Thumb";

interface Props {
  type: "size" | "color";
  variants: VariantForm[];
  images: string[];
  errors: Record<string, string>;
  onChange: (variants: VariantForm[]) => void;
}

export const newVariant = (type: "size" | "color", from?: VariantForm): VariantForm => ({
  id: null, label: "", colorHex: type === "color" ? "#1f2937" : null, price: from?.price ?? "", compareAtPrice: from?.compareAtPrice ?? "", stock: "", seenStock: 0, image: null,
});

export function VariantEditor({ type, variants, images, errors, onChange }: Props) {
  const set = (i: number, change: Partial<VariantForm>) => onChange(variants.map((v, n) => (n === i ? { ...v, ...change } : v)));
  const swap = (i: number, j: number) => onChange(variants.map((v, n) => (n === i ? variants[j] : n === j ? variants[i] : v)));
  const tool = "text-muted hover:text-ink rounded-lg p-2 hover:bg-white disabled:opacity-30";
  return (
    <div className="space-y-3">
      {variants.map((v, i) => {
        const id = `v${i}`;
        const err = (k: string) => errors[`variants.${i}.${k}`];
        const n = v.label || `অপশন ${i + 1}`;
        return (
          <fieldset key={v.id ?? `new-${i}`} className="animate-pop bg-surface rounded-xl p-3 sm:p-4">
            <legend className="sr-only">{n}</legend>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-muted text-xs font-semibold">{type === "color" ? "রং" : "সাইজ"} {i + 1}</span>
              <span className="flex">
                <button type="button" aria-label={`${n} ওপরে নিন`} disabled={i === 0} onClick={() => swap(i, i - 1)} className={tool}><ArrowUp className="h-4 w-4" /></button>
                <button type="button" aria-label={`${n} নিচে নিন`} disabled={i === variants.length - 1} onClick={() => swap(i, i + 1)} className={tool}><ArrowDown className="h-4 w-4" /></button>
                <button type="button" aria-label={`${n} মুছুন`} onClick={() => onChange(variants.filter((_, x) => x !== i))} className={cn(tool, "text-rose-600 hover:text-rose-700")}><Trash2 className="h-4 w-4" /></button>
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <FormField id={`${id}-label`} label="নাম" error={err("label")}>
                <div className="flex gap-2">
                  {type === "color" && <ColorPicker label={`${n}: রং`} value={v.colorHex ?? "#1f2937"} onChange={(colorHex) => set(i, { colorHex })} />}
                  <input id={`${id}-label`} value={v.label} placeholder={type === "color" ? "যেমন: কালো" : "যেমন: 6ml"} onChange={(e) => set(i, { label: e.target.value })} aria-invalid={!!err("label")} className={inputClass(false)} />
                </div>
              </FormField>
              <FormField id={`${id}-price`} label="দাম (৳)" error={err("price")}><input id={`${id}-price`} inputMode="numeric" placeholder="যেমন: 550" value={v.price} onChange={(e) => set(i, { price: e.target.value })} aria-invalid={!!err("price")} className={inputClass(false)} /></FormField>
              <FormField id={`${id}-old`} label="আগের দাম" optional error={err("compareAtPrice")}><input id={`${id}-old`} inputMode="numeric" placeholder="যেমন: 700" value={v.compareAtPrice} onChange={(e) => set(i, { compareAtPrice: e.target.value })} aria-invalid={!!err("compareAtPrice")} className={inputClass(false)} /></FormField>
              <FormField id={`${id}-stock`} label="স্টক" error={err("stock")}><input id={`${id}-stock`} inputMode="numeric" placeholder="যেমন: 20" value={v.stock} onChange={(e) => set(i, { stock: e.target.value })} aria-invalid={!!err("stock")} className={inputClass(false)} /></FormField>
            </div>
            {images.length > 0 && (
              <div role="radiogroup" aria-label={`${n}: ছবি`} className="mt-3 flex flex-wrap items-center gap-2">
                <span className="text-muted text-xs">এই অপশনের ছবি</span>
                <button type="button" role="radio" aria-checked={!v.image} onClick={() => set(i, { image: null })} className={cn("h-10 rounded-lg bg-white px-2 text-xs ring-1", !v.image ? "ring-cta text-cta font-semibold ring-2" : "text-muted ring-black/10")}>প্রধান ছবি</button>
                {[...new Set([...images, ...(v.image ? [v.image] : [])])].map((src, k) => (
                  <button key={src} type="button" role="radio" aria-checked={v.image === src} aria-label={`ছবি ${k + 1}`} onClick={() => set(i, { image: src })} className={cn("rounded-lg ring-1", v.image === src ? "ring-cta ring-2" : "ring-black/10")}><Thumb src={src} className="h-10 w-10" /></button>
                ))}
              </div>
            )}
          </fieldset>
        );
      })}
      {errors.variants && <p role="alert" className="text-sm text-rose-600">{errors.variants}</p>}
      <Button type="button" variant="outline" size="sm" onClick={() => onChange([...variants, newVariant(type, variants.at(-1))])}><Plus className="h-4 w-4" /> আরেকটি {type === "color" ? "রং" : "সাইজ"}</Button>
    </div>
  );
}
