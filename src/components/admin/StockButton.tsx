"use client";

import { AnimatePresence } from "framer-motion";
import { PackagePlus } from "lucide-react";
import { useState } from "react";
import { FormField, inputClass } from "@/components/ui/FormField";
import { adjustStock } from "@/lib/admin/actions/catalog";
import type { StockRow } from "@/lib/admin/catalog";
import { useAction } from "@/lib/hooks/useAction";
import { cn } from "@/lib/utils/cn";
import { toEnglishDigits } from "@/lib/utils/digits";
import { formatNumber } from "@/lib/utils/format";
import { uuid } from "@/lib/utils/uuid";
import { STOCK_REASONS, type StockForm } from "@/lib/validation/product";
import { ConfirmDialog } from "./ConfirmDialog";

type Mode = StockForm["mode"];
const MODES: { mode: Mode; label: string; reasons: StockForm["reason"][] }[] = [
  { mode: "add", label: "যোগ করুন", reasons: ["restock", "return"] },
  { mode: "remove", label: "কমান", reasons: ["damage", "correct"] },
  { mode: "set", label: "গুনে বসান", reasons: ["correct"] },
];

export function StockButton({ row }: { row: StockRow }) {
  const [open, setOpen] = useState(false);
  const name = row.label ? `${row.name} (${row.label})` : row.name;
  return (
    <>
      <button type="button" aria-label={`${name}: স্টক বদলান`} onClick={() => setOpen(true)} className="text-cta ring-cta/30 hover:bg-cta inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap ring-1 hover:text-white"><PackagePlus className="h-4 w-4" /> স্টক বদলান</button>
      <AnimatePresence>{open && <StockDialog row={row} name={name} onClose={() => setOpen(false)} />}</AnimatePresence>
    </>
  );
}

function StockDialog({ row, name, onClose }: { row: StockRow; name: string; onClose: () => void }) {
  const { run, busy } = useAction();
  const [mode, setMode] = useState<Mode>("add");
  const [reason, setReason] = useState<StockForm["reason"]>("restock");
  const [qty, setQty] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string>();
  // Pressing save again after a lost reply repeats the same change; a different change gets a new key.
  const [key, setKey] = useState(uuid);
  const reasons = MODES.find((m) => m.mode === mode)!.reasons;
  const n = Number(toEnglishDigits(qty));
  const after = qty.trim() === "" || !Number.isInteger(n) ? null : mode === "add" ? row.stock + n : mode === "remove" ? row.stock - n : n;

  const save = async () => {
    const r = await run(() => adjustStock({ productId: row.productId, variantId: row.variantId, mode, qty, seen: row.stock, reason, note, key }), "স্টক আপডেট হয়েছে");
    if (r.ok) onClose();
    else setError(r.error);
  };
  const chip = (on: boolean) => cn("rounded-full px-3.5 py-2 text-sm ring-1", on ? "bg-cta ring-cta font-semibold text-white" : "text-muted bg-white ring-black/10");

  return (
    <ConfirmDialog title={name} confirmLabel="সেভ করুন" busy={busy} blocked={after === null || after < 0} onConfirm={save} onClose={onClose}>
      <p>এখন আছে <strong className="text-ink text-base">{formatNumber(row.stock)}টি</strong></p>
      <div role="radiogroup" aria-label="কী করবেন" className="mt-4 flex flex-wrap gap-2">
        {MODES.map((m) => <button key={m.mode} type="button" role="radio" aria-checked={mode === m.mode} onClick={() => { setMode(m.mode); setReason(m.reasons[0]); setKey(uuid()); setError(undefined); }} className={chip(mode === m.mode)}>{m.label}</button>)}
      </div>
      <div className="mt-4 space-y-4">
        <FormField id="st-qty" label={mode === "set" ? "গুনে কয়টি পেলেন" : "কয়টি"} error={error} hint={after === null ? undefined : after < 0 ? "স্টকে এত নেই" : `নতুন স্টক হবে ${formatNumber(after)}টি`}>
          <input id="st-qty" inputMode="numeric" autoComplete="off" value={qty} onChange={(e) => { setQty(e.target.value); setKey(uuid()); setError(undefined); }} className={inputClass(false)} />
        </FormField>
        {reasons.length > 1 && (
          <div role="radiogroup" aria-label="কারণ" className="flex flex-wrap gap-2">
            {reasons.map((r) => <button key={r} type="button" role="radio" aria-checked={reason === r} onClick={() => setReason(r)} className={chip(reason === r)}>{STOCK_REASONS[r]}</button>)}
          </div>
        )}
        <FormField id="st-note" label="নোট" optional><input id="st-note" value={note} maxLength={200} onChange={(e) => setNote(e.target.value)} className={inputClass(false)} /></FormField>
      </div>
    </ConfirmDialog>
  );
}
