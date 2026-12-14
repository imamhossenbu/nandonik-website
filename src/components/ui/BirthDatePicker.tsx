"use client";

import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { inputClass } from "@/components/ui/FormField";
import { cn } from "@/lib/utils/cn";

export const BN_MONTHS = [
  "জানুয়ারি",
  "ফেব্রুয়ারি",
  "মার্চ",
  "এপ্রিল",
  "মে",
  "জুন",
  "জুলাই",
  "আগস্ট",
  "সেপ্টেম্বর",
  "অক্টোবর",
  "নভেম্বর",
  "ডিসেম্বর",
];
const ROW = 40; // px per wheel row
const VISIBLE = 5; // rows shown; the middle one is the pick
const YEARS_BACK = 100;

interface Ymd {
  y: number;
  m: number;
  d: number;
}
interface Item {
  value: number;
  text: string;
  disabled?: boolean;
}

function parse(value: string): Ymd | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  return m ? { y: +m[1], m: +m[2] - 1, d: +m[3] } : null;
}
const pad = (n: number) => String(n).padStart(2, "0");
const toValue = ({ y, m, d }: Ymd) => `${y}-${pad(m + 1)}-${pad(d)}`;
const label = ({ y, m, d }: Ymd) => `${d} ${BN_MONTHS[m]} ${y}`;
const daysIn = (y: number, m: number) => new Date(y, m + 1, 0).getDate();
const after = (a: Ymd, b: Ymd) => (a.y - b.y || a.m - b.m || a.d - b.d) > 0;

/** Keeps the day inside the month and the date not after today. */
function fit(next: Ymd, today: Ymd): Ymd {
  const v = { ...next, d: Math.min(next.d, daysIn(next.y, next.m)) };
  return after(v, today) ? today : v;
}

/**
 * One iOS-style drum: scroll-snap list, rows tilt and fade away from the centre.
 * With `loop`, the list is drawn several times over so it turns endlessly (Dec sits above Jan);
 * after each turn it quietly jumps back to the middle copy.
 */
function Wheel({
  name,
  items,
  value,
  onChange,
  loop = false,
}: {
  name: string;
  items: Item[];
  value: number;
  onChange: (v: number) => void;
  loop?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [top, setTop] = useState(0);
  const settle = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastLen = useRef(0);
  const n = items.length;
  const copies = loop ? 9 : 1;
  const mid = Math.floor(copies / 2);
  const rows = loop ? Array.from({ length: n * copies }, (_, r) => items[r % n]) : items;
  const idx = Math.max(0, items.findIndex((i) => i.value === value));

  const jump = (el: HTMLDivElement, row: number, smooth: boolean) => {
    const t = row * ROW;
    if (typeof el.scrollTo === "function") el.scrollTo({ top: t, behavior: smooth ? "smooth" : "auto" });
    else el.scrollTop = t;
    setTop(t);
  };

  // Bring the chosen row to the centre when the value changes from outside the scroll.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (lastLen.current !== n) {
      // First paint, or the day list grew/shrank: place it without animation.
      lastLen.current = n;
      jump(el, mid * n + idx, false);
      return;
    }
    let row = idx;
    if (loop) {
      // Nearest copy of the value, so the wheel turns the short way round.
      const cur = Math.round(el.scrollTop / ROW);
      const base = Math.floor(cur / n) * n + idx;
      row = [base - n, base, base + n]
        .filter((r) => r >= 0 && r < rows.length)
        .reduce((a, b) => (Math.abs(b - cur) < Math.abs(a - cur) ? b : a));
    }
    if (Math.abs(el.scrollTop - row * ROW) >= 2) jump(el, row, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx, n]);

  useEffect(
    () => () => {
      if (settle.current) clearTimeout(settle.current);
    },
    [],
  );

  const onScroll = () => {
    const el = ref.current;
    if (!el) return;
    setTop(el.scrollTop);
    if (settle.current) clearTimeout(settle.current);
    settle.current = setTimeout(() => {
      const r = Math.min(rows.length - 1, Math.max(0, Math.round(el.scrollTop / ROW)));
      if (rows[r].disabled) {
        // Like iOS: roll back to the nearest allowed row above.
        for (let k = r - 1; k >= 0; k--) {
          if (!rows[k].disabled) {
            onChange(rows[k].value);
            jump(el, k, true);
            return;
          }
        }
        return;
      }
      if (rows[r].value !== value) onChange(rows[r].value);
      if (loop && Math.floor(r / n) !== mid) jump(el, mid * n + (r % n), false);
    }, 90);
  };

  const step = (dir: 1 | -1) => {
    for (let k = 1; k < n; k++) {
      const j = idx + dir * k;
      if (!loop && (j < 0 || j >= n)) return;
      const it = items[((j % n) + n) % n];
      if (!it.disabled) return onChange(it.value);
    }
  };

  return (
    <div
      ref={ref}
      role="listbox"
      aria-label={name}
      tabIndex={0}
      onScroll={onScroll}
      onKeyDown={(e) => {
        if (e.key === "ArrowDown") {
          e.preventDefault();
          step(1);
        }
        if (e.key === "ArrowUp") {
          e.preventDefault();
          step(-1);
        }
      }}
      className="no-scrollbar focus-visible:ring-gold/40 relative z-[1] h-full snap-y snap-mandatory overflow-y-auto overscroll-contain rounded-xl outline-none [perspective:600px] focus-visible:ring-2"
      style={{ paddingBlock: ROW * Math.floor(VISIBLE / 2) }}
    >
      {rows.map((it, r) => {
        const offset = (r * ROW - top) / ROW; // rows away from centre
        const real = !loop || Math.floor(r / n) === mid;
        const on = it.value === value;
        return (
          <div
            key={r}
            role={real ? "option" : undefined}
            aria-hidden={real ? undefined : true}
            aria-selected={real ? on : undefined}
            aria-disabled={real && it.disabled ? true : undefined}
            onClick={() => !it.disabled && onChange(it.value)}
            className={cn(
              "flex snap-center items-center justify-center text-[17px] whitespace-nowrap select-none",
              it.disabled ? "cursor-default text-gray-300" : on ? "text-navy cursor-pointer font-semibold" : "cursor-pointer text-gray-500",
            )}
            style={{
              height: ROW,
              transform: `rotateX(${Math.max(-70, Math.min(70, -offset * 22))}deg)`,
              opacity: Math.max(0.25, 1 - Math.abs(offset) * 0.28),
            }}
          >
            {it.text}
          </div>
        );
      })}
    </div>
  );
}

interface Props {
  id: string;
  value: string;
  onChange: (value: string) => void;
}

export function BirthDatePicker({ id, value, onChange }: Props) {
  const selected = parse(value);
  const [open, setOpen] = useState(false);
  const [today, setToday] = useState<Ymd>({ y: 0, m: 0, d: 0 });
  const [draft, setDraft] = useState<Ymd>({ y: 0, m: 0, d: 1 });
  const [sheet, setSheet] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  const openPicker = () => {
    const now = new Date();
    const t = { y: now.getFullYear(), m: now.getMonth(), d: now.getDate() };
    setToday(t);
    setDraft(selected ?? { y: t.y - 25, m: 0, d: 1 });
    // Phones get an iOS-style bottom sheet; wider screens a popover under the field.
    setSheet(
      typeof window.matchMedia === "function" &&
        !window.matchMedia("(min-width: 640px)").matches,
    );
    setOpen(true);
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onDown = (e: MouseEvent) => {
      const t = e.target as Node;
      if (!root.current?.contains(t) && !panel.current?.contains(t))
        setOpen(false);
    };
    if (!sheet)
      panel.current?.scrollIntoView?.({ block: "nearest", behavior: "smooth" });
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onDown);
    };
  }, [open, sheet]);

  const set = (patch: Partial<Ymd>) =>
    setDraft((d) => fit({ ...d, ...patch }, today));

  const days: Item[] = Array.from(
    { length: daysIn(draft.y, draft.m) },
    (_, i) => ({
      value: i + 1,
      text: String(i + 1),
      disabled: after({ ...draft, d: i + 1 }, today),
    }),
  );
  const months: Item[] = BN_MONTHS.map((text, m) => ({
    value: m,
    text,
    disabled: draft.y === today.y && m > today.m,
  }));
  const years: Item[] = Array.from({ length: YEARS_BACK + 1 }, (_, i) => {
    const y = today.y - YEARS_BACK + i;
    return { value: y, text: String(y) };
  });

  const backdropEl = (
    <motion.div
      aria-hidden
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      onClick={() => setOpen(false)}
      className="fixed inset-0 z-[55] bg-black/30"
    />
  );
  const dialogEl = (
    <motion.div
      ref={panel}
      role="dialog"
      aria-label="জন্মতারিখ বেছে নিন"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 420, damping: 36 }}
      className={cn(
        "bg-white",
        sheet
          ? "pb-safe fixed inset-x-0 bottom-0 z-[60] rounded-t-3xl shadow-2xl"
          : "shadow-soft absolute left-0 z-30 mt-2 w-full max-w-[360px] rounded-2xl ring-1 ring-black/5",
      )}
    >
      {sheet && (
        <div className="mx-auto mt-2 h-1 w-10 rounded-full bg-gray-200" />
      )}
      <div className="border-hairline flex items-center justify-between border-b px-4 py-3">
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="text-muted hover:text-navy rounded-lg px-2 py-1 text-[15px] transition"
        >
          বাতিল
        </button>
        <div className="text-center">
          <p className="text-navy text-[15px] font-semibold">জন্মতারিখ</p>
          <p className="text-gold text-xs font-medium" aria-live="polite">
            {label(draft)}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            onChange(toValue(draft));
            setOpen(false);
          }}
          className="text-navy hover:bg-surface rounded-lg px-2 py-1 text-[15px] font-semibold transition"
        >
          ঠিক আছে
        </button>
      </div>

      <div className="relative mx-3 my-3" style={{ height: ROW * VISIBLE }}>
        <div
          aria-hidden
          className="bg-surface pointer-events-none absolute inset-x-0 rounded-xl"
          style={{ top: ROW * 2, height: ROW }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 z-[2] h-16 bg-gradient-to-b from-white to-transparent"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-16 bg-gradient-to-t from-white to-transparent"
        />
        <div className="grid h-full grid-cols-[1fr_1.6fr_1.2fr] gap-1">
          <Wheel
            loop
            name="দিন"
            items={days}
            value={draft.d}
            onChange={(d) => set({ d })}
          />
          <Wheel
            loop
            name="মাস"
            items={months}
            value={draft.m}
            onChange={(m) => set({ m })}
          />
          <Wheel
            name="বছর"
            items={years}
            value={draft.y}
            onChange={(y) => set({ y })}
          />
        </div>
      </div>

      {selected && (
        <div className="border-hairline border-t px-4 py-2.5 text-center">
          <button
            type="button"
            onClick={() => {
              onChange("");
              setOpen(false);
            }}
            className="rounded-lg px-3 py-1 text-sm font-medium text-rose-600 transition hover:bg-rose-50"
          >
            মুছে দিন
          </button>
        </div>
      )}
    </motion.div>
  );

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
        <span
          id={`${id}-value`}
          className={selected ? undefined : "text-gray-400"}
        >
          {selected ? label(selected) : "তারিখ বেছে নিন"}
        </span>
      </button>

      {open && !sheet && dialogEl}
      {open &&
        sheet &&
        createPortal(
          <>
            {backdropEl}
            {dialogEl}
          </>,
          document.body,
        )}
    </div>
  );
}
