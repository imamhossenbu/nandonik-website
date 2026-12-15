"use client";

import { Star } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils/cn";

const FIVE = [1, 2, 3, 4, 5];

/** A rating, also with part of a star. */
export function Stars({ rating, className }: { rating: number; className?: string }) {
  return (
    <span role="img" aria-label={`${rating} এর মধ্যে 5 স্টার`} className={cn("relative inline-flex h-4 shrink-0", className)}>
      <span className="flex h-full gap-[2px]">{FIVE.map((i) => <Star key={i} aria-hidden className="h-full w-auto fill-black/10 text-transparent" />)}</span>
      <span className="absolute inset-y-0 left-0 flex gap-[2px] overflow-hidden" style={{ width: `${(rating / 5) * 100}%` }}>{FIVE.map((i) => <Star key={i} aria-hidden className="fill-gold h-full w-auto shrink-0 text-transparent" />)}</span>
    </span>
  );
}

const WORDS = ["", "ভালো লাগেনি", "মোটামুটি", "ঠিক আছে", "ভালো", "খুব ভালো"];

export function StarInput({ value, onChange, invalid }: { value: number; onChange: (n: number) => void; invalid?: boolean }) {
  const [over, setOver] = useState(0);
  const shown = over || value;
  return (
    <div className="flex items-center gap-3">
      <div role="radiogroup" aria-label="কয়টি তারা" aria-invalid={invalid || undefined} onPointerLeave={() => setOver(0)} className="flex">
        {FIVE.map((i) => (
          <button
            key={i}
            type="button"
            role="radio"
            aria-checked={value === i}
            aria-label={`${i} তারা`}
            tabIndex={i === (value || 1) ? 0 : -1}
            onPointerEnter={(e) => e.pointerType === "mouse" && setOver(i)}
            onClick={() => onChange(i)}
            onKeyDown={(e) => {
              const step = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
              if (!step) return;
              e.preventDefault();
              const n = Math.min(5, Math.max(1, (value || 0) + step));
              onChange(n);
              (e.currentTarget.parentElement!.children[n - 1] as HTMLElement).focus();
            }}
            className="focus-visible:ring-gold/40 rounded-lg p-1 transition-transform duration-150 outline-none hover:scale-115 focus-visible:ring-2 active:scale-95"
          >
            <Star aria-hidden className={cn("h-8 w-8 transition-colors duration-150", i <= shown ? "fill-gold text-gold" : "fill-black/5 text-black/20")} strokeWidth={1.5} />
          </button>
        ))}
      </div>
      <span aria-live="polite" className="text-muted text-sm">{WORDS[shown]}</span>
    </div>
  );
}
