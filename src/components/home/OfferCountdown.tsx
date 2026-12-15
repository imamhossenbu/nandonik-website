"use client";

import { Clock } from "lucide-react";
import { useNow } from "@/lib/hooks/useNow";
import { formatNumber } from "@/lib/utils/format";

const pad = (n: number) => String(n).padStart(2, "0");

function useTimeLeft(endsAt: string) {
  const now = useNow();
  const left = now === null ? 0 : Date.parse(endsAt) - now;
  if (!(left > 0)) return null;
  const s = Math.floor(left / 1000);
  return { d: Math.floor(s / 86400), h: Math.floor(s / 3600) % 24, m: Math.floor(s / 60) % 60, s: s % 60 };
}

/** Days, hours, minutes and seconds in boxes. Nothing before the page is live, or after the end. */
export function OfferCountdown({ endsAt }: { endsAt: string }) {
  const t = useTimeLeft(endsAt);
  if (!t) return null;
  const parts = [[formatNumber(t.d), "দিন"], [pad(t.h), "ঘণ্টা"], [pad(t.m), "মিনিট"], [pad(t.s), "সেকেন্ড"]];
  return (
    <div>
      <p className="text-ink mb-2 flex items-center gap-1.5 text-sm font-medium"><Clock className="h-4 w-4 text-[#bf4800]" /> অফার শেষ হতে বাকি</p>
      <div role="timer" aria-live="off" className="flex gap-1.5">
        {parts.map(([n, label]) => (
          <span key={label} className="flex w-14 flex-col items-center rounded-xl bg-white py-1.5 ring-1 ring-black/5">
            <span className="font-latin text-lg leading-6 font-bold text-[#bf4800] tabular-nums">{n}</span>
            <span className="text-muted text-[11px] leading-4">{label}</span>
          </span>
        ))}
      </div>
    </div>
  );
}

/** One line for a product card. */
export function OfferTimeLeft({ endsAt }: { endsAt: string }) {
  const t = useTimeLeft(endsAt);
  if (!t) return null;
  return (
    <span role="timer" aria-live="off" aria-label="অফার শেষ হতে বাকি" className="flex items-center gap-1 font-semibold whitespace-nowrap text-[#bf4800]">
      <Clock className="h-3.5 w-3.5" />
      <span className="font-latin tabular-nums">{t.d > 0 && `${formatNumber(t.d)}দিন `}{pad(t.h)}:{pad(t.m)}:{pad(t.s)}</span>
    </span>
  );
}
