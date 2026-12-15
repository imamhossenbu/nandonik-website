"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Loader2, Search, SlidersHorizontal, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { Combobox, type ComboOption } from "@/components/ui/Combobox";
import { DateRangePicker } from "@/components/ui/DateRangePicker";
import { fieldCls } from "@/components/ui/field";
import { niceStep, RangeSlider } from "@/components/ui/RangeSlider";
import { priceLabel } from "@/components/shop/filterLabels";
import { linkWith } from "@/lib/admin/link";
import { cn } from "@/lib/utils/cn";
import { rangeLabel } from "@/lib/utils/dates";
import { formatNumber, formatPrice } from "@/lib/utils/format";

export type FilterField = { label: string; /** Kept behind the "ফিল্টার" button. */ more?: boolean } & (
  | { kind: "select"; key: string; /** The first one, with an empty value, means no filter. */ options: ComboOption[]; /** A setting rather than a filter (sorting): no chip. */ plain?: boolean; searchable?: boolean }
  | { kind: "dates" }
  | { kind: "amount"; top: number }
);

interface Props {
  path: string;
  /** What the address bar says now, without the page number. */
  params: Record<string, string>;
  search?: { label: string; placeholder: string };
  fields: FilterField[];
  children: React.ReactNode;
}

const WAIT_MS = 350;
const num = (s: string | undefined) => (s ? Number(s) : undefined);

/** Search and filters over a list. Every change applies by itself and is kept in the address bar. */
export function Filters({ path, params, search, fields, children }: Props) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [q, setQ] = useState(params.q ?? "");
  const [shownQ, setShownQ] = useState(params.q ?? "");
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState<[number, number] | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  // Two quick changes build on each other even when the first has not loaded yet.
  const want = useRef(params);
  const now = JSON.stringify(params);
  useEffect(() => { want.current = JSON.parse(now); }, [now]);
  useEffect(() => () => clearTimeout(timer.current), []);

  // The text changed from outside (back button, a link): follow it.
  if ((params.q ?? "") !== shownQ) {
    setShownQ(params.q ?? "");
    if (!pending) setQ(params.q ?? "");
  }

  const go = (change: Record<string, string>) => {
    clearTimeout(timer.current);
    want.current = { ...want.current, q: q.trim(), ...change };
    const href = linkWith(path, want.current, {});
    start(() => router.replace(href, { scroll: false }));
  };
  const type = (text: string) => {
    setQ(text);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => go({ q: text.trim() }), WAIT_MS);
  };

  const chips: { text: string; clear: Record<string, string> }[] = [];
  const add = (text: string | null | undefined, clear: Record<string, string>) => { if (text) chips.push({ text, clear }); };
  if (params.q) add(`“${params.q}”`, { q: "" });
  const isOn = (f: FilterField) => (f.kind === "select" ? !!params[f.key] : f.kind === "dates" ? !!(params.from || params.to) : !!(params.min || params.max));
  for (const f of fields) {
    if (!isOn(f)) continue;
    if (f.kind === "dates") add(rangeLabel(params.from ?? "", params.to ?? ""), { from: "", to: "" });
    else if (f.kind === "amount") add(priceLabel(num(params.min), num(params.max)), { min: "", max: "" });
    else if (!f.plain) add(f.options.find((o) => o.value === params[f.key])?.label, { [f.key]: "" });
  }
  const clearAll = () => {
    setQ("");
    go(Object.assign({}, ...chips.map((c) => c.clear)));
  };

  const draw = (f: FilterField) => {
    if (f.kind === "dates") return <DateRangePicker key="dates" label={f.label} from={params.from ?? ""} to={params.to ?? ""} onChange={(from, to) => go({ from, to })} className="min-w-44 flex-1 sm:flex-none" />;
    if (f.kind === "select") {
      const box = <Combobox id={`f-${f.key}`} label={f.label} size="sm" value={params[f.key] ?? ""} options={f.options} searchable={f.searchable} placeholder={f.options[0]?.label} onChange={(v) => go({ [f.key]: v })} />;
      return f.more ? <div key={f.key}><p aria-hidden className="text-muted mb-1.5 text-xs font-medium">{f.label}</p>{box}</div> : <div key={f.key} className="min-w-40 flex-1 sm:w-48 sm:flex-none">{box}</div>;
    }
    const step = niceStep(f.top);
    const top = Math.max(step, Math.ceil(f.top / step) * step);
    const value: [number, number] = [Math.min(num(params.min) ?? 0, top), Math.min(num(params.max) ?? top, top)];
    const [a, b] = amount ?? value;
    return (
      <div key="amount">
        <p className="text-muted mb-1.5 flex justify-between gap-2 text-xs font-medium"><span>{f.label}</span><span className="text-ink tabular-nums">{formatPrice(a)} – {formatPrice(b)}{b >= top && "+"}</span></p>
        <RangeSlider min={0} max={top} step={step} value={value} labels={["কমপক্ষে", "সর্বোচ্চ"]} format={formatPrice} onChange={setAmount} onCommit={([lo, hi]) => { setAmount(null); go({ min: lo > 0 ? String(lo) : "", max: hi < top ? String(hi) : "" }); }} />
      </div>
    );
  };
  const more = fields.filter((f) => f.more);
  const onInside = more.filter(isOn).length;

  return (
    <>
      <div className="border-b border-black/5 p-4 sm:px-5">
        <div className="flex flex-wrap gap-2.5">
          {search && (
            <div className="relative w-full sm:w-auto sm:min-w-56 sm:flex-1">
              <Search className="text-muted pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2" />
              <input type="text" enterKeyHint="search" autoComplete="off" value={q} onChange={(e) => type(e.target.value)} onKeyDown={(e) => e.key === "Enter" && go({})} aria-label={search.label} placeholder={search.placeholder} className={cn(fieldCls, "h-11 py-0 pr-10 pl-11")} />
              {pending ? <Loader2 aria-hidden className="text-gold absolute top-1/2 right-3.5 -mt-2 h-4 w-4 animate-spin" /> : q && <button type="button" aria-label="লেখা মুছুন" onClick={() => { setQ(""); go({ q: "" }); }} className="text-muted hover:text-ink hover:bg-surface absolute top-1/2 right-2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full"><X className="h-4 w-4" /></button>}
            </div>
          )}
          {fields.filter((f) => !f.more).map(draw)}
          {more.length > 0 && (
            <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className={cn("flex h-11 items-center gap-2 rounded-xl border px-4 text-sm font-medium transition", open ? "border-cta bg-cta/5 text-cta" : "border-navy/15 text-ink hover:border-navy/30")}>
              <SlidersHorizontal className="h-4 w-4" /> ফিল্টার
              {onInside > 0 && <span className="bg-cta grid h-5 min-w-5 place-items-center rounded-full px-1.5 text-xs font-bold text-white">{formatNumber(onInside)}</span>}
            </button>
          )}
        </div>
        <Fold open={open}><div className="grid gap-x-6 gap-y-4 pt-4 sm:grid-cols-2 xl:grid-cols-3">{more.map(draw)}</div></Fold>
        <AnimatePresence initial={false}>
          {chips.length > 0 && (
            <motion.div key="chips" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }} className="overflow-hidden">
              <div className="flex flex-wrap items-center gap-2 pt-3">
                {chips.map((c) => (
                  <button key={c.text} type="button" aria-label={`${c.text} সরান`} onClick={() => { if ("q" in c.clear) setQ(""); go(c.clear); }} className="animate-pop bg-cta/8 text-cta hover:bg-cta/15 flex items-center gap-1.5 rounded-full py-1 pr-2 pl-3 text-sm transition">{c.text} <X className="h-3.5 w-3.5" /></button>
                ))}
                <button type="button" onClick={clearAll} className="px-1 text-sm text-rose-600 hover:underline">সব মুছুন</button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <div aria-busy={pending} className={cn("transition-opacity duration-200", pending && "pointer-events-none opacity-45")}>{children}</div>
    </>
  );
}

/** Opens and closes its content by height. Lets menus inside stick out once it is open. */
export function Fold({ open, children }: { open: boolean; children: React.ReactNode }) {
  const [still, setStill] = useState(open);
  return (
    <AnimatePresence initial={false}>
      {open && (
        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }} onAnimationStart={() => setStill(false)} onAnimationComplete={() => setStill(true)} className={cn(!(still && open) && "overflow-hidden")}>
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
