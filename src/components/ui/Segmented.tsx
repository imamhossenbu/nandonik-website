"use client";

import { motion } from "framer-motion";
import { useId } from "react";
import { cn } from "@/lib/utils/cn";

export const PILL = { type: "spring", stiffness: 420, damping: 36 } as const;

interface Props<T extends string> {
  label: string;
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (value: T) => void;
  className?: string;
}

/** One choice out of a few, with a pill that slides to it. */
export function Segmented<T extends string>({ label, value, options, onChange, className }: Props<T>) {
  const id = useId();
  const move = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const i = (options.findIndex((o) => o.value === value) + step + options.length) % options.length;
    onChange(options[i].value);
    e.currentTarget.querySelectorAll<HTMLElement>("[role=radio]")[i]?.focus();
  };
  return (
    <div role="radiogroup" aria-label={label} onKeyDown={move} className={cn("bg-surface inline-flex max-w-full flex-wrap gap-1 rounded-2xl p-1", className)}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={on}
            tabIndex={on ? 0 : -1}
            onClick={() => onChange(o.value)}
            className={cn("relative isolate rounded-xl px-4 py-2 text-sm transition-colors duration-200", on ? "font-semibold text-white" : "text-muted hover:text-ink")}
          >
            {on && <motion.span layoutId={id} transition={PILL} className="bg-cta absolute inset-0 -z-10 rounded-xl shadow-sm" />}
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
