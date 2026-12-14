"use client";

import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { inputClass } from "@/components/ui/FormField";
import { cn } from "@/lib/utils/cn";

export const BN_MONTHS = [
  "জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন",
  "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর",
];
/** Week starts on Saturday, as on Bangladeshi calendars. */
const WEEKDAYS = ["শনি", "রবি", "সোম", "মঙ্গল", "বুধ", "বৃহঃ", "শুক্র"];
const PAGE = 12;

type Step = "year" | "month" | "day";
interface Ymd { y: number; m: number; d: number }

function parse(value: string): Ymd | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  return m ? { y: +m[1], m: +m[2] - 1, d: +m[3] } : null;
}
const pad = (n: number) => String(n).padStart(2, "0");
const toValue = ({ y, m, d }: Ymd) => `${y}-${pad(m + 1)}-${pad(d)}`;
const label = ({ y, m, d }: Ymd) => `${d} ${BN_MONTHS[m]} ${y}`;
const cmp = (a: Ymd, b: Ymd) => (a.y - b.y) * 400 + (a.m - b.m) * 32 + (a.d - b.d);

interface Props {
  id: string;
  value: string;
  onChange: (value: string) => void;
}

export function BirthDatePicker({ id, value, onChange }: Props) {
  const selected = parse(value);
  const [open, setOpen] = useState(false);
  const [today, setToday] = useState<Ymd>({ y: 0, m: 0, d: 0 });
  const [step, setStep] = useState<Step>("year");
  const [view, setView] = useState({ y: 0, m: 0, pageStart: 0 });
  const root = useRef<HTMLDivElement>(null);

  const openPicker = () => {
    const now = new Date();
    const t = { y: now.getFullYear(), m: now.getMonth(), d: now.getDate() };
    const base = selected ?? { y: t.y - 25, m: 0, d: 1 };
    setToday(t);
    setView({ y: base.y, m: base.m, pageStart: Math.floor(base.y / PAGE) * PAGE });
    setStep(selected ? "day" : "year");
    setOpen(true);
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onDown = (e: MouseEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onDown);
    };
  }, [open]);

  const pick = (d: number) => {
    onChange(toValue({ y: view.y, m: view.m, d }));
    setOpen(false);
  };

  const daysInMonth = new Date(view.y, view.m + 1, 0).getDate();
  const lead = (new Date(view.y, view.m, 1).getDay() + 1) % 7;
  const atLatestMonth = view.y > today.y || (view.y === today.y && view.m >= today.m);

  const navBtn = "text-navy grid h-8 w-8 place-items-center rounded-lg transition hover:bg-surface disabled:opacity-30 disabled:hover:bg-transparent";
  const cell = "rounded-xl py-2.5 text-sm font-medium transition disabled:cursor-not-allowed disabled:text-gray-300";

  let header: React.ReactNode;
  let body: React.ReactNode;
  if (step === "year") {
    const years = Array.from({ length: PAGE }, (_, i) => view.pageStart + i);
    header = (
      <>
        <button type="button" aria-label="আগের বছরগুলো" className={navBtn} onClick={() => setView((v) => ({ ...v, pageStart: v.pageStart - PAGE }))}>
          <ChevronLeft className="h-4 w-4" />
        </button>
        <span className="text-navy text-sm font-semibold">{years[0]} – {years[PAGE - 1]}</span>
        <button type="button" aria-label="পরের বছরগুলো" disabled={view.pageStart + PAGE > today.y} className={navBtn} onClick={() => setView((v) => ({ ...v, pageStart: v.pageStart + PAGE }))}>
          <ChevronRight className="h-4 w-4" />
        </button>
      </>
    );
    body = (
      <div className="grid grid-cols-3 gap-1.5">
        {years.map((y) => (
          <button
            key={y}
            type="button"
            disabled={y > today.y}
            aria-pressed={selected?.y === y}
            onClick={() => {
              setView((v) => ({ ...v, y, m: y === today.y ? Math.min(v.m, today.m) : v.m }));
              setStep("month");
            }}
            className={cn(cell, selected?.y === y ? "bg-navy text-white" : "text-navy hover:bg-gold/15")}
          >
            {y}
          </button>
        ))}
      </div>
    );
  } else if (step === "month") {
    header = (
      <>
        <button type="button" aria-label="আগের বছর" className={navBtn} onClick={() => setView((v) => ({ ...v, y: v.y - 1 }))}>
          <ChevronLeft className="h-4 w-4" />
        </button>
        <button type="button" className="text-navy hover:text-gold rounded-lg px-2 py-1 text-sm font-semibold transition" onClick={() => {
          setView((v) => ({ ...v, pageStart: Math.floor(v.y / PAGE) * PAGE }));
          setStep("year");
        }}>
          {view.y}
        </button>
        <button type="button" aria-label="পরের বছর" disabled={view.y >= today.y} className={navBtn} onClick={() => setView((v) => ({ ...v, y: v.y + 1 }))}>
          <ChevronRight className="h-4 w-4" />
        </button>
      </>
    );
    body = (
      <div className="grid grid-cols-3 gap-1.5">
        {BN_MONTHS.map((name, m) => {
          const on = selected?.y === view.y && selected.m === m;
          return (
            <button
              key={name}
              type="button"
              disabled={view.y === today.y && m > today.m}
              aria-pressed={on}
              onClick={() => {
                setView((v) => ({ ...v, m }));
                setStep("day");
              }}
              className={cn(cell, on ? "bg-navy text-white" : "text-navy hover:bg-gold/15")}
            >
              {name}
            </button>
          );
        })}
      </div>
    );
  } else {
    header = (
      <>
        <button type="button" aria-label="আগের মাস" className={navBtn} onClick={() => setView((v) => (v.m === 0 ? { ...v, y: v.y - 1, m: 11 } : { ...v, m: v.m - 1 }))}>
          <ChevronLeft className="h-4 w-4" />
        </button>
        <button type="button" className="text-navy hover:text-gold rounded-lg px-2 py-1 text-sm font-semibold transition" onClick={() => setStep("month")}>
          {BN_MONTHS[view.m]} {view.y}
        </button>
        <button type="button" aria-label="পরের মাস" disabled={atLatestMonth} className={navBtn} onClick={() => setView((v) => (v.m === 11 ? { ...v, y: v.y + 1, m: 0 } : { ...v, m: v.m + 1 }))}>
          <ChevronRight className="h-4 w-4" />
        </button>
      </>
    );
    body = (
      <div className="grid grid-cols-7 gap-1 text-center">
        {WEEKDAYS.map((w, i) => (
          <span key={w} className={cn("pb-1 text-[11px] font-semibold", i === 6 ? "text-gold" : "text-gray-500")}>{w}</span>
        ))}
        {Array.from({ length: lead }, (_, i) => <span key={`b${i}`} />)}
        {Array.from({ length: daysInMonth }, (_, i) => {
          const day = { y: view.y, m: view.m, d: i + 1 };
          const on = !!selected && cmp(selected, day) === 0;
          const isToday = cmp(today, day) === 0;
          return (
            <button
              key={i}
              type="button"
              aria-label={label(day)}
              aria-pressed={on}
              disabled={cmp(day, today) > 0}
              onClick={() => pick(day.d)}
              className={cn(
                "aspect-square rounded-full text-sm transition disabled:cursor-not-allowed disabled:text-gray-300",
                on ? "bg-navy font-semibold text-white" : "text-navy hover:bg-gold/15",
                isToday && !on && "ring-gold ring-1",
              )}
            >
              {day.d}
            </button>
          );
        })}
      </div>
    );
  }

  const steps: { key: Step; text: string }[] = [
    { key: "year", text: "বছর" },
    { key: "month", text: "মাস" },
    { key: "day", text: "দিন" },
  ];

  return (
    <div ref={root} className="relative">
      <button
        id={id}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-describedby={`${id}-value`}
        onClick={() => (open ? setOpen(false) : openPicker())}
        className={inputClass(true, "text-left")}
      >
        <span id={`${id}-value`} className={selected ? undefined : "text-gray-400"}>{selected ? label(selected) : "তারিখ বেছে নিন"}</span>
      </button>

      {open && (
        <motion.div
          role="dialog"
          aria-label="জন্মতারিখ বেছে নিন"
          initial={{ opacity: 0, y: -6, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.16 }}
          className="shadow-soft absolute left-0 z-30 mt-2 w-full min-w-[280px] max-w-[340px] origin-top-left rounded-2xl bg-white p-3 ring-1 ring-black/5"
        >
          <ol className="bg-surface mb-3 flex rounded-xl p-1 text-xs font-medium" aria-label="ধাপ">
            {steps.map((s, i) => {
              const active = s.key === step;
              const done = steps.findIndex((x) => x.key === step) > i;
              return (
                <li key={s.key} className="flex-1">
                  <button
                    type="button"
                    disabled={!done}
                    aria-current={active ? "step" : undefined}
                    onClick={() => {
                      if (s.key === "year") setView((v) => ({ ...v, pageStart: Math.floor(v.y / PAGE) * PAGE }));
                      setStep(s.key);
                    }}
                    className={cn(
                      "w-full rounded-lg py-1.5 transition",
                      active ? "text-navy bg-white shadow-sm" : done ? "text-navy/70 hover:text-navy" : "text-gray-400",
                    )}
                  >
                    {i + 1}. {s.text}
                  </button>
                </li>
              );
            })}
          </ol>
          <div className="mb-2 flex items-center justify-between">{header}</div>
          {body}
          <div className="border-hairline mt-3 flex items-center justify-between border-t pt-2.5">
            {selected ? (
              <button type="button" onClick={() => { onChange(""); setOpen(false); }} className="rounded-lg px-2 py-1 text-sm font-medium text-rose-600 transition hover:bg-rose-50">
                মুছে দিন
              </button>
            ) : <span />}
            <button type="button" aria-label="বন্ধ করুন" onClick={() => setOpen(false)} className={navBtn}>
              <X className="h-4 w-4" />
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
}
