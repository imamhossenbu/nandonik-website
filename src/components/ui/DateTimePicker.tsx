"use client";

import { CalendarClock, ChevronDown, ChevronUp } from "lucide-react";
import { useRef, useState } from "react";
import { dayLabel, dayOf } from "@/lib/utils/dates";
import { cn } from "@/lib/utils/cn";
import { Calendar } from "./Calendar";
import { inputClass } from "./field";
import { Pop } from "./Pop";
import { Segmented } from "./Segmented";

interface Props {
  id: string;
  /** "2026-12-15T16:05", a moment in Dhaka. */
  value: string;
  onChange: (value: string) => void;
  invalid?: boolean;
  placeholder?: string;
  min?: string;
}

const two = (n: number) => String(n).padStart(2, "0");

function Wheel({ label, value, text, step, onStep, onType }: { label: string; value: number; text: string; step: number; onStep: (n: number) => void; onType: (n: number) => void }) {
  const arrow = "text-muted hover:text-ink hover:bg-surface grid h-7 w-full place-items-center rounded-lg transition";
  return (
    <div className="w-14">
      <button type="button" aria-label={`${label} বাড়ান`} onClick={() => onStep(step)} className={arrow}><ChevronUp className="h-4 w-4" /></button>
      <input
        aria-label={label}
        inputMode="numeric"
        value={text}
        onFocus={(e) => e.target.select()}
        onChange={(e) => { const n = Number(e.target.value.slice(-2)); if (Number.isInteger(n)) onType(n); }}
        onKeyDown={(e) => { if (e.key === "ArrowUp" || e.key === "ArrowDown") { e.preventDefault(); onStep(e.key === "ArrowUp" ? step : -step); } }}
        data-value={value}
        className="text-ink bg-surface focus:ring-gold/40 w-full rounded-xl py-1.5 text-center text-xl font-semibold tabular-nums outline-none focus:bg-white focus:ring-2"
      />
      <button type="button" aria-label={`${label} কমান`} onClick={() => onStep(-step)} className={arrow}><ChevronDown className="h-4 w-4" /></button>
    </div>
  );
}

export function DateTimePicker({ id, value, onChange, invalid, placeholder = "তারিখ ও সময় বেছে নিন", min }: Props) {
  const [open, setOpen] = useState(false);
  const [today, setToday] = useState("");
  const anchor = useRef<HTMLButtonElement>(null);
  const day = value.slice(0, 10);
  const [h, m] = value ? value.slice(11, 16).split(":").map(Number) : [10, 0];
  const pm = h >= 12;
  const set = (d: string, hour: number, minute: number) => onChange(`${d || today}T${two((hour + 24) % 24)}:${two((minute + 60) % 60)}`);
  const text = value ? `${dayLabel(day)}, ${h % 12 || 12}:${two(m)} ${pm ? "PM" : "AM"}` : "";

  return (
    <div className="relative">
      <button
        ref={anchor}
        id={id}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-invalid={invalid || undefined}
        onClick={() => { setToday(dayOf(Date.now())); setOpen(!open); }}
        className={cn(inputClass(true), "truncate text-left", open && "border-gold ring-gold/20 ring-4")}
      >
        <CalendarClock aria-hidden className={cn("absolute top-1/2 left-4 h-[18px] w-[18px] -translate-y-1/2 transition-colors", open ? "text-gold" : "text-gray-500")} />
        {text || <span className="text-gray-400">{placeholder}</span>}
      </button>
      <Pop open={open} onClose={() => setOpen(false)} anchor={anchor} label="তারিখ ও সময়">
        <Calendar from={day} to={day} today={today} min={min} onPick={(d) => set(d, h, m)} />
        <div className="mt-3 flex items-center justify-center gap-2 border-t border-black/5 pt-3">
          <Wheel label="ঘণ্টা" value={h} text={String(h % 12 || 12)} step={1} onStep={(n) => set(day, h + n, m)} onType={(n) => n >= 1 && n <= 12 && set(day, (n % 12) + (pm ? 12 : 0), m)} />
          <span className="text-ink text-xl font-semibold">:</span>
          <Wheel label="মিনিট" value={m} text={two(m)} step={5} onStep={(n) => set(day, h, m + n)} onType={(n) => n <= 59 && set(day, h, n)} />
          <Segmented label="দিনের ভাগ" value={pm ? "PM" : "AM"} options={[{ value: "AM", label: "AM" }, { value: "PM", label: "PM" }]} onChange={(p) => set(day, (h % 12) + (p === "PM" ? 12 : 0), m)} className="ml-1" />
        </div>
        <button type="button" onClick={() => { setOpen(false); anchor.current?.focus(); }} className="bg-cta hover:bg-cta-hover mt-3 w-full rounded-xl py-2.5 text-sm font-semibold text-white transition active:scale-[.98]">ঠিক আছে</button>
      </Pop>
    </div>
  );
}
