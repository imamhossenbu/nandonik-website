"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowDownUp, Check, ChevronDown } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { useFilterNav } from "@/lib/hooks/useFilterNav";
import { cn } from "@/lib/utils/cn";
import type { ProductQuery, SortKey } from "@/lib/utils/catalog";

const OPTIONS: { value: SortKey; label: string }[] = [
  { value: "newest", label: "নতুন আগে" },
  { value: "price_asc", label: "দাম: কম থেকে বেশি" },
  { value: "price_desc", label: "দাম: বেশি থেকে কম" },
  { value: "discount", label: "বেশি ছাড় আগে" },
];

/** Styled listbox dropdown for sorting (replaces the native select). */
export function SortSelect({ basePath, current }: { basePath: string; current: ProductQuery }) {
  const go = useFilterNav(basePath);
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const selected = OPTIONS.findIndex((o) => o.value === (current.sort ?? "newest"));
  const [open, setOpen] = useState(false);
  const [focus, setFocus] = useState(selected);

  const openList = () => {
    setFocus(selected);
    setOpen(true);
  };
  const close = (returnFocus = true) => {
    setOpen(false);
    if (returnFocus) trigger.current?.focus();
  };
  const choose = (i: number) => {
    close();
    if (i !== selected) go({ ...current, sort: OPTIONS[i].value });
  };

  useEffect(() => {
    if (!open) return;
    list.current?.focus();
    const onDown = (e: MouseEvent) => {
      if (!root.current?.contains(e.target as Node)) close(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  const onListKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") setFocus((f) => Math.min(OPTIONS.length - 1, f + 1));
    else if (e.key === "ArrowUp") setFocus((f) => Math.max(0, f - 1));
    else if (e.key === "Home") setFocus(0);
    else if (e.key === "End") setFocus(OPTIONS.length - 1);
    else if (e.key === "Enter" || e.key === " ") choose(focus);
    else if (e.key === "Escape" || e.key === "Tab") close(e.key === "Escape");
    else return;
    e.preventDefault();
  };

  return (
    <div ref={root} className="relative">
      <button
        ref={trigger}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-label={`সাজান: ${OPTIONS[selected].label}`}
        onClick={() => (open ? close() : openList())}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            openList();
          }
        }}
        className={cn(
          "text-navy inline-flex h-10 items-center gap-2 rounded-full border bg-white pr-3 pl-4 text-sm font-medium transition",
          open ? "border-navy ring-4 ring-gold/20" : "border-navy/15 hover:border-navy/40",
        )}
      >
        <ArrowDownUp className="h-4 w-4 text-gray-400" />
        <span className="hidden text-gray-500 sm:inline">সাজান:</span>
        {OPTIONS[selected].label}
        <ChevronDown className={cn("h-4 w-4 transition-transform", open && "rotate-180")} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.ul
            ref={list}
            id={`${id}-list`}
            role="listbox"
            tabIndex={-1}
            aria-label="সাজানোর ধরন"
            aria-activedescendant={`${id}-opt-${focus}`}
            onKeyDown={onListKey}
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 z-30 mt-2 w-56 origin-top-right rounded-2xl bg-white p-1.5 shadow-[0_20px_40px_-12px_rgba(30,58,95,0.3)] ring-1 ring-navy/10 focus:outline-none"
          >
            {OPTIONS.map((o, i) => {
              const isSel = i === selected;
              return (
                <li
                  key={o.value}
                  id={`${id}-opt-${i}`}
                  role="option"
                  aria-selected={isSel}
                  onMouseEnter={() => setFocus(i)}
                  onClick={() => choose(i)}
                  className={cn(
                    "flex cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors",
                    i === focus ? "bg-sky/60" : "",
                    isSel ? "text-navy font-semibold" : "text-gray-700",
                  )}
                >
                  {o.label}
                  {isSel && <Check className="text-gold h-4 w-4" strokeWidth={3} />}
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
