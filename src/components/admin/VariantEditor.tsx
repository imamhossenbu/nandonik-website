"use client";

import Link from "next/link";
import { BookmarkPlus, Check, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { inputClass } from "@/components/ui/FormField";
import { addToOptionSet } from "@/lib/admin/actions/options";
import type { OptionSet } from "@/lib/admin/options";
import { useAction } from "@/lib/hooks/useAction";
import { cn } from "@/lib/utils/cn";
import { formatNumber } from "@/lib/utils/format";
import { addColors, addSizes, colorsOf, fillAll, missingPairs, moveValue, recolor, removeValue, renameValue, restorePair, rowName, setImage, sizesOf, type Axis, type Common } from "@/lib/utils/variants";
import type { VariantForm } from "@/lib/validation/product";
import { OptionChips, type OptionItem } from "./OptionChips";
import { Thumb } from "./Thumb";

interface Props {
  type: "size" | "color" | "both";
  variants: VariantForm[];
  /** As they are in the shop now, to warn about what a save will delete. */
  saved: VariantForm[];
  images: string[];
  sets: OptionSet[];
  /** Price and stock for every row. */
  common: Common;
  errors: Record<string, string>;
  onChange: (variants: VariantForm[]) => void;
}

const WORD = { color: "রং", size: "সাইজ" } as const;

/** Choose colours and sizes by tapping; every pair becomes a row with its own price and stock. */
export function VariantEditor({ type, variants: rows, saved, images, sets, common, errors, onChange }: Props) {
  const axes: Axis[] = type === "both" ? ["color", "size"] : [type];
  const set = (i: number, change: Partial<VariantForm>) => onChange(rows.map((r, n) => (n === i ? { ...r, ...change } : r)));
  const ready = axes.every((a) => rows.length > 0 && rows.every((r) => r[a]));
  const missing = type === "both" && ready ? missingPairs(rows) : [];
  const gone = saved.filter((s) => s.id && !rows.some((r) => r.id === s.id));
  const pictureAxis: Axis = type === "size" ? "size" : "color";
  const pictureNames = pictureAxis === "color" ? colorsOf(rows).map((c) => c.name) : sizesOf(rows);
  const canFill = rows.length > 0 && Object.values(common).some((x) => x.trim());

  return (
    <div className="mt-6 space-y-6">
      {axes.map((axis) => <AxisPicker key={axis} axis={axis} rows={rows} sets={sets.filter((s) => s.kind === axis)} common={common} onChange={onChange} />)}

      {rows.length > 0 && (
        <section aria-label="দাম ও স্টকের তালিকা">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-ink text-sm font-semibold">{formatNumber(rows.length)}টি অপশন</h3>
            <Button type="button" variant="outline" size="sm" disabled={!canFill} onClick={() => onChange(fillAll(rows, common))}><Check className="h-4 w-4" /> ওপরের দাম ও স্টক সবগুলোতে বসান</Button>
          </div>
          <div className="divide-y divide-black/5 rounded-xl ring-1 ring-black/5">
            <div aria-hidden className="text-muted bg-surface grid grid-cols-[1fr_1fr_1fr_2.25rem] gap-2 rounded-t-xl px-3 py-2 text-xs font-semibold sm:grid-cols-[minmax(0,1.4fr)_1fr_1fr_1fr_2.25rem]">
              <span className="hidden sm:block">অপশন</span><span>দাম (৳)</span><span>আগের দাম</span><span>স্টক</span>
            </div>
            {rows.map((r, i) => {
              const name = rowName(r) || `অপশন ${i + 1}`;
              const wrong = ["color", "size", "label", "price", "compareAtPrice", "stock"].flatMap((k) => errors[`variants.${i}.${k}`] ?? []);
              const box = (key: "price" | "compareAtPrice" | "stock", label: string, placeholder: string) => (
                <input aria-label={`${name}: ${label}`} inputMode="numeric" placeholder={placeholder} value={r[key]} onChange={(e) => set(i, { [key]: e.target.value })} aria-invalid={!!errors[`variants.${i}.${key}`]} className={inputClass(false, "h-10 px-3 py-0")} />
              );
              return (
                <div key={r.id ?? `${r.color},${r.size}`} role="group" aria-label={name} className="px-3 py-2">
                  <div className="grid grid-cols-[1fr_1fr_1fr_2.25rem] items-center gap-2 sm:grid-cols-[minmax(0,1.4fr)_1fr_1fr_1fr_2.25rem]">
                    <p className="text-ink col-span-4 flex min-w-0 items-center gap-2 text-sm font-medium sm:col-span-1">
                      {r.colorHex && type !== "size" && <span aria-hidden className="h-4 w-4 shrink-0 rounded-full ring-1 ring-black/15" style={{ backgroundColor: r.colorHex }} />}
                      <span className="truncate">{name}</span>
                    </p>
                    {box("price", "দাম", "550")}
                    {box("compareAtPrice", "আগের দাম", "নেই")}
                    {box("stock", "স্টক", "20")}
                    <button type="button" aria-label={`${name} মুছুন`} title="এটি নেই" onClick={() => onChange(rows.filter((_, n) => n !== i))} className="grid h-9 w-9 place-items-center rounded-lg text-rose-600 hover:bg-rose-50"><Trash2 className="h-4 w-4" /></button>
                  </div>
                  {wrong.length > 0 && <p role="alert" className="mt-1 text-sm text-rose-600">{[...new Set(wrong)].join(" · ")}</p>}
                </div>
              );
            })}
          </div>
          {missing.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
              <span className="text-muted text-xs">বাদ দেওয়া, চাপলে ফিরবে:</span>
              {missing.map((p) => <button key={rowName(p)} type="button" aria-label={`${rowName(p)} ফিরিয়ে আনুন`} onClick={() => onChange(restorePair(rows, p, common))} className="text-muted hover:border-navy/40 hover:text-ink flex items-center gap-1 rounded-full border border-dashed border-black/20 px-3 py-1 text-xs transition"><Plus className="h-3 w-3" />{rowName(p)}</button>)}
            </div>
          )}
        </section>
      )}

      {gone.length > 0 && <p role="status" className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900">সেভ করলে এগুলো স্টকসহ মুছে যাবে: {gone.map((g) => `${rowName(g)} (${formatNumber(g.seenStock)}টি)`).join(", ")}</p>}
      {errors.variants && <p role="alert" className="text-sm text-rose-600">{errors.variants}</p>}

      {images.length > 0 && pictureNames.length > 0 && (
        <section aria-label="অপশনের ছবি" className="space-y-2">
          <h3 className="text-ink text-sm font-semibold">{pictureAxis === "color" ? "কোন রঙের কোন ছবি" : "কোন সাইজের কোন ছবি"}</h3>
          {pictureNames.map((name) => {
            const image = rows.find((r) => r[pictureAxis] === name)?.image ?? null;
            return (
              <div key={name} role="radiogroup" aria-label={`${name}: ছবি`} className="flex flex-wrap items-center gap-2">
                <span className="text-muted w-20 truncate text-sm">{name}</span>
                <button type="button" role="radio" aria-checked={!image} onClick={() => onChange(setImage(rows, pictureAxis, name, null))} className={cn("h-10 rounded-lg bg-white px-2 text-xs ring-1", !image ? "ring-cta text-cta font-semibold ring-2" : "text-muted ring-black/10")}>প্রধান ছবি</button>
                {[...new Set([...images, ...(image ? [image] : [])])].map((src, k) => (
                  <button key={src} type="button" role="radio" aria-checked={image === src} aria-label={`ছবি ${k + 1}`} onClick={() => onChange(setImage(rows, pictureAxis, name, src))} className={cn("rounded-lg ring-1", image === src ? "ring-cta ring-2" : "ring-black/10")}><Thumb src={src} className="h-10 w-10" /></button>
                ))}
              </div>
            );
          })}
        </section>
      )}
    </div>
  );
}

function AxisPicker({ axis, rows, sets, common, onChange }: { axis: Axis; rows: VariantForm[]; sets: OptionSet[]; common: Common; onChange: (rows: VariantForm[]) => void }) {
  const { run, busy } = useAction();
  const chosen: OptionItem[] = axis === "color" ? colorsOf(rows) : sizesOf(rows).map((name) => ({ name, hex: null }));
  const has = (name: string) => chosen.some((c) => c.name.toLowerCase() === name.toLowerCase());
  // Opens on the list this product already uses.
  const [active, setActive] = useState(() => [...sets].sort((a, b) => b.items.filter((i) => has(i.name)).length - a.items.filter((i) => has(i.name)).length)[0]?.id);
  const list = sets.find((s) => s.id === active) ?? sets[0];
  const add = (items: OptionItem[]) => onChange(axis === "color" ? addColors(rows, items.map((i) => ({ name: i.name, hex: i.hex ?? "#9ca3af" })), common) : addSizes(rows, items.map((i) => i.name), common));
  const known = sets.flatMap((s) => s.items);
  const unknown = chosen.filter((c) => !known.some((k) => k.name.toLowerCase() === c.name.toLowerCase()));
  const word = WORD[axis];
  const [editing, setEditing] = useState(false);

  return (
    <section aria-label={`${word} বাছাই`} className="bg-surface space-y-3 rounded-2xl p-4">
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="text-ink mr-1 text-sm font-semibold">{word}</h3>
        {sets.length > 1 && sets.map((s) => (
          <button key={s.id} type="button" aria-pressed={s.id === list?.id} onClick={() => setActive(s.id)} className={cn("rounded-full px-3 py-1 text-xs transition", s.id === list?.id ? "bg-navy font-semibold text-white" : "text-muted hover:text-ink bg-white ring-1 ring-black/10")}>{s.name}</button>
        ))}
        {chosen.length > unknown.length && <button type="button" aria-expanded={editing} onClick={() => setEditing(!editing)} className="text-cta ml-auto text-xs hover:underline">{editing ? "হয়েছে" : axis === "color" ? "নাম, রং বা ক্রম বদলান" : "নাম বা ক্রম বদলান"}</button>}
        <Link href="/admin/options" target="_blank" className={cn("text-cta text-xs hover:underline", chosen.length === unknown.length && "ml-auto")}>তালিকা সাজান</Link>
      </div>
      {list ? (
        <div role="group" aria-label={list.name} className="flex flex-wrap gap-2">
          {list.items.map((i) => {
            const on = has(i.name);
            return (
              <button key={i.name} type="button" aria-pressed={on} onClick={() => (on ? onChange(removeValue(rows, axis, chosen.find((c) => c.name.toLowerCase() === i.name.toLowerCase())!.name)) : add([i]))} className={cn("flex h-10 items-center gap-2 rounded-xl border px-3.5 text-sm font-medium transition active:scale-95", on ? "border-cta bg-cta/8 text-cta" : "border-navy/15 text-ink hover:border-navy/40 bg-white")}>
                {i.hex && <span aria-hidden className="h-4 w-4 rounded-full ring-1 ring-black/15" style={{ backgroundColor: i.hex }} />}
                {i.name}
                {on && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
              </button>
            );
          })}
          {list.items.some((i) => !has(i.name)) && <button type="button" onClick={() => add(list.items)} className="text-cta h-10 px-2 text-sm font-semibold hover:underline">সবগুলো</button>}
        </div>
      ) : (
        <p className="text-muted text-sm">এখনো কোনো তালিকা নেই। নিচে লিখে যোগ করুন, অথবা “তালিকা সাজান” থেকে একবার বানিয়ে রাখুন।</p>
      )}
      <OptionChips
        kind={axis} items={editing ? chosen : unknown} names={chosen.map((c) => c.name)} known={known} onAdd={add}
        onRename={(from, to) => onChange(renameValue(rows, axis, from, to))}
        onRecolor={(name, hex) => onChange(recolor(rows, name, hex))}
        onRemove={(name) => onChange(removeValue(rows, axis, name))}
        onMove={(name) => onChange(moveValue(rows, axis, name))}
      />
      {list && unknown.length > 0 && (
        <button type="button" disabled={busy} onClick={() => run(() => addToOptionSet(list.id, unknown), `“${list.name}” তালিকায় রাখা হয়েছে`)} className="text-cta flex items-center gap-1.5 text-left text-sm hover:underline disabled:opacity-50">
          <BookmarkPlus className="h-4 w-4 shrink-0" /> {unknown.map((u) => u.name).join(", ")}: পরের পণ্যের জন্য “{list.name}” তালিকায় রাখুন
        </button>
      )}
    </section>
  );
}
