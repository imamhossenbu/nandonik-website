"use client";

import { useRef, useState } from "react";
import { cn } from "@/lib/utils/cn";

type Pair = [number, number];

interface Props {
  min: number;
  max: number;
  step?: number;
  value: Pair;
  /** What the two handles are called. */
  labels: [string, string];
  format: (n: number) => string;
  /** While a handle moves; null once it is let go. */
  onChange?: (value: Pair | null) => void;
  /** When it is let go. */
  onCommit: (value: Pair) => void;
  /** How many things there are along the way, drawn as a small hill above the line. */
  bars?: number[];
}

/** A range with two handles, for a mouse, a finger or the keyboard. */
export function RangeSlider({ min, max, step = 1, value, labels, format, onChange, onCommit, bars }: Props) {
  const track = useRef<HTMLDivElement>(null);
  const [drag, setDrag] = useState<Pair | null>(null);
  const [held, setHeld] = useState<0 | 1 | null>(null);
  const pending = useRef<Pair | null>(null);
  const now = drag ?? value;
  const span = Math.max(1, max - min);
  const pct = (n: number) => Math.min(100, Math.max(0, ((n - min) / span) * 100));

  const put = (i: 0 | 1, raw: number) => {
    const cur = pending.current ?? now;
    const snapped = raw >= max ? max : Math.max(min, min + Math.round((raw - min) / step) * step);
    const next: Pair = i === 0 ? [Math.min(snapped, cur[1]), cur[1]] : [cur[0], Math.max(snapped, cur[0])];
    pending.current = next;
    setDrag(next);
    onChange?.(next);
  };
  const letGo = () => {
    const last = pending.current;
    pending.current = null;
    setHeld(null);
    setDrag(null);
    onChange?.(null);
    if (last && (last[0] !== value[0] || last[1] !== value[1])) onCommit(last);
  };
  const fromX = (x: number) => {
    const r = track.current!.getBoundingClientRect();
    return min + ((x - r.left) / r.width) * span;
  };
  const down = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const at = fromX(e.clientX);
    const i = now[0] === now[1] ? (at < now[0] ? 0 : 1) : Math.abs(at - now[0]) <= Math.abs(at - now[1]) ? 0 : 1;
    setHeld(i);
    put(i, at);
    track.current!.querySelectorAll<HTMLElement>("[role=slider]")[i].focus({ preventScroll: true });
  };
  const key = (i: 0 | 1) => (e: React.KeyboardEvent) => {
    const cur = (pending.current ?? now)[i];
    const to = { ArrowRight: cur + step, ArrowUp: cur + step, ArrowLeft: cur - step, ArrowDown: cur - step, PageUp: cur + step * 5, PageDown: cur - step * 5, Home: min, End: max }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    put(i, to);
  };
  const tall = Math.max(1, ...(bars ?? []));

  return (
    <div className="px-3 select-none">
      {bars && (
        <div aria-hidden className="flex h-12 items-end gap-0.5">
          {bars.map((n, i) => {
            const mid = min + ((i + 0.5) / bars.length) * span;
            return <span key={i} className={cn("flex-1 rounded-t-sm transition-colors duration-200", mid >= now[0] && mid <= now[1] ? "bg-gold/55" : "bg-navy/10")} style={{ height: n ? `${Math.max(10, (n / tall) * 100)}%` : 2 }} />;
          })}
        </div>
      )}
      <div ref={track} onPointerDown={down} onPointerMove={(e) => held !== null && put(held, fromX(e.clientX))} onPointerUp={letGo} onPointerCancel={letGo} className="relative h-7 cursor-pointer touch-none">
        <span aria-hidden className="bg-navy/12 absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full" />
        <span aria-hidden className="bg-cta absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full" style={{ left: `${pct(now[0])}%`, right: `${100 - pct(now[1])}%` }} />
        {([0, 1] as const).map((i) => (
          <span
            key={i}
            role="slider"
            tabIndex={0}
            aria-label={labels[i]}
            aria-valuemin={i === 0 ? min : now[0]}
            aria-valuemax={i === 0 ? now[1] : max}
            aria-valuenow={now[i]}
            aria-valuetext={format(now[i])}
            onKeyDown={key(i)}
            onKeyUp={letGo}
            className={cn("border-cta focus-visible:ring-gold/30 absolute top-1/2 h-6 w-6 -translate-x-1/2 -translate-y-1/2 cursor-grab rounded-full border-[3px] bg-white shadow-md transition-[scale,box-shadow] duration-150 outline-none hover:scale-110 focus-visible:ring-4", held === i && "z-[1] scale-115 cursor-grabbing")}
            style={{ left: `${pct(now[i])}%` }}
          />
        ))}
      </div>
    </div>
  );
}

/** A round step that gives about forty stops. */
export function niceStep(span: number): number {
  return [1, 5, 10, 20, 50, 100, 200, 500, 1000, 5000].find((s) => span / s <= 40) ?? 10_000;
}
