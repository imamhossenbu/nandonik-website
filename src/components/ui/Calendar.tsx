"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils/cn";
import { addMonths, dayLabel, monthGrid, monthLabel, monthStart, WEEKDAYS } from "@/lib/utils/dates";

interface Props {
  /** The chosen day, or the two ends of a range. */
  from: string;
  to: string;
  /** The month to open on when nothing is chosen. */
  today: string;
  min?: string;
  max?: string;
  onPick: (day: string) => void;
}

const nav = "text-muted hover:text-ink hover:bg-surface grid h-9 w-9 place-items-center rounded-full transition disabled:pointer-events-none disabled:opacity-30";

export function Calendar({ from, to, today, min, max, onPick }: Props) {
  const [month, setMonth] = useState(monthStart(to || from || today));
  const [dir, setDir] = useState(1);
  const [hover, setHover] = useState("");
  // While only the first end is chosen, the range follows the pointer.
  const end = to || hover;
  const [lo, hi] = from && end && end < from ? [end, from] : [from, end || from];
  const turn = (n: number) => {
    setDir(n);
    setMonth((m) => addMonths(m, n));
  };

  return (
    <div className="w-full sm:w-[19.5rem]">
      <div className="mb-2 flex items-center justify-between">
        <button type="button" aria-label="আগের মাস" disabled={!!min && month <= min} onClick={() => turn(-1)} className={nav}><ChevronLeft className="h-5 w-5" /></button>
        <p aria-live="polite" className="text-ink font-semibold">{monthLabel(month)}</p>
        <button type="button" aria-label="পরের মাস" disabled={!!max && addMonths(month, 1) > max} onClick={() => turn(1)} className={nav}><ChevronRight className="h-5 w-5" /></button>
      </div>
      <div aria-hidden className="text-muted grid grid-cols-7 text-center text-xs">{WEEKDAYS.map((d) => <span key={d} className="py-1.5">{d}</span>)}</div>
      <div className="relative overflow-hidden">
        <AnimatePresence mode="popLayout" initial={false} custom={dir}>
          <motion.div key={month} initial={{ opacity: 0, x: dir * 28 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: dir * -28 }} transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }} className="grid grid-cols-7" onPointerLeave={() => setHover("")}>
            {monthGrid(month).map((d) => {
              const other = d.slice(0, 7) !== month.slice(0, 7);
              if (other) return <span key={d} aria-hidden className="h-10" />;
              const edge = d === lo || d === hi;
              const inside = !!lo && d > lo && d < hi;
              return (
                <button
                  key={d}
                  type="button"
                  aria-label={dayLabel(d)}
                  aria-pressed={edge || inside}
                  aria-current={d === today ? "date" : undefined}
                  disabled={(!!min && d < min) || (!!max && d > max)}
                  onPointerEnter={() => from && !to && setHover(d)}
                  onClick={() => onPick(d)}
                  className={cn(
                    "relative isolate h-10 text-[15px] tabular-nums transition-colors disabled:text-black/20",
                    inside && "bg-cta/8",
                    lo !== hi && d === lo && "bg-cta/8 rounded-l-full",
                    lo !== hi && d === hi && "bg-cta/8 rounded-r-full",
                    edge ? "font-semibold text-white" : "text-ink",
                  )}
                >
                  <span aria-hidden className={cn("absolute inset-y-0.5 left-1/2 -z-10 aspect-square -translate-x-1/2 rounded-full transition", edge ? "bg-cta" : d === today ? "ring-gold ring-[1.5px] ring-inset" : "hover:bg-black/5", "[button:enabled:hover>&]:ring-1 [button:enabled:hover>&]:ring-cta/40")} />
                  {Number(d.slice(8))}
                </button>
              );
            })}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
