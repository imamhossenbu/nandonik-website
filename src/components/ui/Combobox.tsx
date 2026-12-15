"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, ChevronDown, Search } from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils/cn";
import { fieldCls } from "./FormField";

export interface ComboOption {
  value: string;
  label: string;
  /** Extra search terms, e.g. the English name. */
  keywords?: string;
  /** Right-aligned note, e.g. a delivery charge. */
  hint?: string;
}

interface Props {
  id: string;
  value: string;
  onChange: (value: string) => void;
  options: ComboOption[];
  placeholder?: string;
  searchable?: boolean;
  searchPlaceholder?: string;
  icon?: React.ComponentType<{ className?: string }>;
  invalid?: boolean;
  disabled?: boolean;
  onBlur?: () => void;
  /** Names the field when there is no <label> for it. */
  label?: string;
  /** `sm` is the height of the filter bars. */
  size?: "sm" | "md";
}

const norm = (s: string) => s.toLowerCase().normalize("NFC").trim();

/** Styled, searchable single-select (ARIA combobox + listbox) with a fixed-height scrolling list. */
export function Combobox({ id, value, onChange, options, placeholder = "বাছাই করুন", searchable = false, searchPlaceholder = "খুঁজুন…", icon: Icon, invalid, disabled, onBlur, label, size = "md" }: Props) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const listId = useId();
  const reduce = useReducedMotion();

  const selected = options.find((o) => o.value === value);
  const filtered = useMemo(() => {
    const q = norm(query);
    if (!q) return options;
    return options.filter((o) => norm(o.label).includes(q) || (o.keywords && norm(o.keywords).includes(q)));
  }, [options, query]);

  const openList = () => {
    setQuery("");
    const idx = Math.max(0, options.findIndex((o) => o.value === value));
    setActive(idx);
    setOpen(true);
  };
  const close = (refocus = true) => {
    setOpen(false);
    onBlur?.();
    if (refocus) triggerRef.current?.focus();
  };
  const pick = (o: ComboOption) => {
    onChange(o.value);
    close();
  };

  // Focus the search box (or the list) when opening.
  useEffect(() => {
    if (!open) return;
    (searchable ? searchRef.current : listRef.current)?.focus();
  }, [open, searchable]);

  // Close on outside click.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) close(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Keep the active option in view.
  useEffect(() => {
    if (!open) return;
    const el = listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`);
    el?.scrollIntoView?.({ block: "nearest" });
  }, [active, open]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    const last = filtered.length - 1;
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setActive((a) => Math.min(last, a + 1));
        break;
      case "ArrowUp":
        e.preventDefault();
        setActive((a) => Math.max(0, a - 1));
        break;
      case "Home":
        if (!searchable) { e.preventDefault(); setActive(0); }
        break;
      case "End":
        if (!searchable) { e.preventDefault(); setActive(last); }
        break;
      case "Enter":
        e.preventDefault();
        if (filtered[active]) pick(filtered[active]);
        break;
      case "Escape":
        e.preventDefault();
        close();
        break;
      case "Tab":
        close(false);
        break;
    }
  };

  const activeId = filtered[active] ? `${listId}-o${active}` : undefined;

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={triggerRef}
        id={id}
        type="button"
        role="combobox"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-invalid={invalid || undefined}
        disabled={disabled}
        onClick={() => (open ? close() : openList())}
        onKeyDown={(e) => {
          if (!open && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
            e.preventDefault();
            openList();
          }
        }}
        className={cn(fieldCls, Icon ? "pl-11" : "pl-4", "flex cursor-pointer items-center justify-between gap-3 pr-3 text-left disabled:cursor-not-allowed disabled:bg-gray-50 disabled:opacity-70", size === "sm" && "h-11 py-0 text-sm", open && "border-gold ring-4 ring-gold/20")}
      >
        {Icon && <Icon className={cn("pointer-events-none absolute top-1/2 left-4 h-[18px] w-[18px] -translate-y-1/2 transition-colors", open ? "text-gold" : "text-gray-500")} />}
        <span className={cn("truncate", !selected && "text-gray-500")}>{selected ? selected.label : placeholder}</span>
        <span className="flex items-center gap-2">
          {selected?.hint && <span className="rounded-full bg-gold-light/70 px-2 py-0.5 text-xs font-semibold text-navy">{selected.hint}</span>}
          <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ duration: reduce ? 0 : 0.25 }} className="text-gray-500">
            <ChevronDown className="h-4.5 w-4.5" />
          </motion.span>
        </span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={reduce ? false : { opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformOrigin: "top" }}
            className="absolute inset-x-0 top-full z-40 mt-2 overflow-hidden rounded-xl bg-white shadow-pop ring-1 ring-navy/10"
          >
            {searchable && (
              <div className="border-b border-navy/8 p-2">
                <div className="relative">
                  <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gray-500" />
                  <input
                    ref={searchRef}
                    value={query}
                    onChange={(e) => {
                      setQuery(e.target.value);
                      setActive(0);
                    }}
                    onKeyDown={onKeyDown}
                    placeholder={searchPlaceholder}
                    aria-controls={listId}
                    aria-activedescendant={activeId}
                    aria-autocomplete="list"
                    className="w-full rounded-xl bg-cream/70 py-2.5 pr-3 pl-9 text-sm text-navy placeholder:text-gray-400 focus:bg-white focus:ring-2 focus:ring-gold/40 focus:outline-none"
                  />
                </div>
              </div>
            )}
            <ul
              ref={listRef}
              id={listId}
              role="listbox"
              tabIndex={searchable ? -1 : 0}
              aria-labelledby={id}
              aria-activedescendant={searchable ? undefined : activeId}
              onKeyDown={searchable ? undefined : onKeyDown}
              className="max-h-64 overflow-y-auto overscroll-contain p-1.5 focus:outline-none [scrollbar-width:thin]"
            >
              {filtered.length === 0 && <li className="px-3 py-6 text-center text-sm text-gray-600">কিছু পাওয়া যায়নি</li>}
              {filtered.map((o, i) => {
                const isSel = o.value === value;
                const isActive = i === active;
                return (
                  <li
                    key={o.value}
                    id={`${listId}-o${i}`}
                    data-index={i}
                    role="option"
                    aria-selected={isSel}
                    onPointerMove={() => setActive(i)}
                    onClick={() => pick(o)}
                    className={cn(
                      "flex cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors",
                      isActive ? "bg-cream text-navy" : "text-gray-700",
                      isSel && "font-semibold text-navy",
                    )}
                  >
                    <span className="flex items-center gap-2">
                      <Check className={cn("h-4 w-4 text-gold transition-opacity", isSel ? "opacity-100" : "opacity-0")} />
                      {o.label}
                    </span>
                    {o.hint && <span className={cn("text-xs", isActive || isSel ? "text-navy" : "text-gray-500")}>{o.hint}</span>}
                  </li>
                );
              })}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
