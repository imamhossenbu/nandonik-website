"use client";

import { Check, ChevronDown } from "lucide-react";
import { useRef, useState } from "react";
import { cn } from "@/lib/utils/cn";
import { Pop } from "./Pop";

const SWATCHES: [string, string][] = [
  ["#111827", "কালো"], ["#6b7280", "ধূসর"], ["#d1d5db", "হালকা ধূসর"], ["#ffffff", "সাদা"], ["#f5ecd7", "ক্রিম"], ["#c8a165", "বিস্কুট"],
  ["#7c4a21", "বাদামি"], ["#7f1d1d", "মেরুন"], ["#dc2626", "লাল"], ["#f97316", "কমলা"], ["#f4c430", "হলুদ"], ["#b08a45", "সোনালি"],
  ["#84cc16", "টিয়া"], ["#15803d", "সবুজ"], ["#9fd8c8", "মিন্ট"], ["#0f766e", "ফিরোজা"], ["#7dd3fc", "আকাশি"], ["#2563eb", "নীল"],
  ["#16243a", "নেভি"], ["#7c3aed", "বেগুনি"], ["#c4b5fd", "ল্যাভেন্ডার"], ["#f9a8d4", "গোলাপি"], ["#db2777", "ম্যাজেন্টা"], ["#fda4af", "পিচ"],
];
const light = (hex: string) => parseInt(hex.slice(1, 3), 16) * 0.3 + parseInt(hex.slice(3, 5), 16) * 0.59 + parseInt(hex.slice(5, 7), 16) * 0.11 > 160;

export function ColorPicker({ label, value, onChange }: { label: string; value: string; onChange: (hex: string) => void }) {
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState(value);
  const anchor = useRef<HTMLButtonElement>(null);
  const pick = (hex: string) => {
    setCode(hex);
    onChange(hex);
  };
  return (
    <div className="relative shrink-0">
      <button ref={anchor} type="button" aria-label={label} aria-haspopup="dialog" aria-expanded={open} onClick={() => { setCode(value); setOpen(!open); }} className={cn("grid h-12 w-12 place-items-center rounded-xl border p-1 transition", open ? "border-gold ring-gold/20 ring-4" : "border-navy/15 hover:border-navy/40")}>
        <span className="grid h-full w-full place-items-center rounded-lg ring-1 ring-black/10 ring-inset" style={{ backgroundColor: value }}><ChevronDown className={cn("h-4 w-4", light(value) ? "text-black/60" : "text-white/80")} /></span>
      </button>
      <Pop open={open} onClose={() => setOpen(false)} anchor={anchor} label={label}>
        <div className="grid grid-cols-6 gap-2">
          {SWATCHES.map(([hex, name]) => (
            <button key={hex} type="button" aria-label={name} title={name} aria-pressed={hex === value} onClick={() => pick(hex)} className={cn("grid aspect-square min-w-9 place-items-center rounded-full ring-1 ring-black/10 transition hover:scale-110", hex === value && "ring-cta ring-2 ring-offset-2")} style={{ backgroundColor: hex }}>
              {hex === value && <Check className={cn("h-4 w-4", light(hex) ? "text-black/70" : "text-white")} strokeWidth={3} />}
            </button>
          ))}
        </div>
        <label className="text-muted mt-4 flex items-center gap-3 text-sm">
          <span className="shrink-0">রঙের কোড</span>
          <input
            value={code}
            maxLength={7}
            placeholder="#1f2937"
            onChange={(e) => {
              setCode(e.target.value);
              const hex = e.target.value.trim().toLowerCase();
              if (/^#[0-9a-f]{6}$/.test(hex)) onChange(hex);
            }}
            className="border-navy/15 focus:border-gold focus:ring-gold/20 text-ink font-latin w-full min-w-0 rounded-xl border px-3 py-2 outline-none focus:ring-4"
          />
        </label>
      </Pop>
    </div>
  );
}
