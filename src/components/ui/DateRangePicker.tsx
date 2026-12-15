"use client";

import { CalendarDays, ChevronDown, X } from "lucide-react";
import { useRef, useState } from "react";
import { cn } from "@/lib/utils/cn";
import { addDays, addMonths, dayOf, monthStart, rangeLabel } from "@/lib/utils/dates";
import { Calendar } from "./Calendar";
import { Pop } from "./Pop";

interface Props {
  label: string;
  from: string;
  to: string;
  onChange: (from: string, to: string) => void;
  /** Today in Dhaka; read from the clock when left out. */
  today?: string;
  placeholder?: string;
  align?: "left" | "right";
  className?: string;
  /** Without it there is always a range (the dashboard). */
  clearable?: boolean;
}

const PRESETS: [string, (t: string) => [string, string]][] = [
  ["আজ", (t) => [t, t]],
  ["গতকাল", (t) => [addDays(t, -1), addDays(t, -1)]],
  ["শেষ 7 দিন", (t) => [addDays(t, -6), t]],
  ["শেষ 30 দিন", (t) => [addDays(t, -29), t]],
  ["এই মাস", (t) => [monthStart(t), t]],
  ["গত মাস", (t) => [addMonths(monthStart(t), -1), addDays(monthStart(t), -1)]],
];

export function DateRangePicker({ label, from, to, onChange, today: given, placeholder = "সব তারিখ", align = "left", className, clearable = true }: Props) {
  const [open, setOpen] = useState(false);
  const [start, setStart] = useState("");
  const [today, setToday] = useState(given ?? "");
  const anchor = useRef<HTMLButtonElement>(null);
  const text = rangeLabel(from, to);
  const done = (a: string, b: string) => {
    setStart("");
    setOpen(false);
    onChange(a, b);
  };
  const pick = (d: string) => {
    if (!start) return setStart(d);
    done(...((d < start ? [d, start] : [start, d]) as [string, string]));
  };

  return (
    <div className={cn("relative", className)}>
      <button
        ref={anchor}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={`${label}: ${text || placeholder}`}
        onClick={() => { setToday(given ?? dayOf(Date.now())); setStart(""); setOpen(!open); }}
        className={cn("flex h-11 w-full items-center gap-2.5 rounded-xl border bg-white px-3.5 text-sm whitespace-nowrap transition", open ? "border-gold ring-gold/20 ring-4" : "border-navy/15 hover:border-navy/30", text ? "text-ink font-medium" : "text-muted")}
      >
        <CalendarDays className={cn("h-4.5 w-4.5 shrink-0 transition-colors", open ? "text-gold" : "text-gray-500")} />
        <span className="flex-1 truncate text-left">{text || placeholder}</span>
        <ChevronDown className={cn("h-4 w-4 shrink-0 text-gray-500 transition-transform duration-200", open && "rotate-180")} />
      </button>
      <Pop open={open} onClose={() => { setOpen(false); setStart(""); }} anchor={anchor} label={label} align={align}>
        <div className="sm:flex sm:gap-4">
          <div className="no-scrollbar mb-3 flex gap-1.5 overflow-x-auto sm:mb-0 sm:w-32 sm:flex-col sm:border-r sm:border-black/5 sm:pr-3">
            {PRESETS.map(([name, range]) => {
              const [a, b] = today ? range(today) : ["", ""];
              const on = !start && a === from && b === to;
              return <button key={name} type="button" aria-pressed={on} onClick={() => done(a, b)} className={cn("shrink-0 rounded-xl px-3 py-2 text-left text-sm whitespace-nowrap transition", on ? "bg-cta font-semibold text-white" : "text-ink bg-surface sm:hover:bg-surface hover:bg-black/8 sm:bg-transparent")}>{name}</button>;
            })}
            {clearable && (from || to) && <button type="button" aria-label="তারিখ মুছুন" onClick={() => done("", "")} className="flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 text-sm whitespace-nowrap text-rose-600 transition hover:bg-rose-50"><X className="h-4 w-4" /> মুছুন</button>}
          </div>
          <div>
            <Calendar from={start || from} to={start ? "" : to} today={today} max={today} onPick={pick} />
            <p aria-live="polite" className="text-muted mt-2 text-center text-xs">{start ? "এবার শেষ দিনটি বেছে নিন" : "শুরুর দিন, তারপর শেষের দিন বেছে নিন"}</p>
          </div>
        </div>
      </Pop>
    </div>
  );
}
