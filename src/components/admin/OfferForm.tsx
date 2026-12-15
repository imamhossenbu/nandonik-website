"use client";

import { useRouter } from "next/navigation";
import { Loader2, Search } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { DateTimePicker } from "@/components/ui/DateTimePicker";
import { FormField, inputClass } from "@/components/ui/FormField";
import { Segmented } from "@/components/ui/Segmented";
import { saveOffer } from "@/lib/admin/actions/catalog";
import type { AdminProduct } from "@/lib/admin/catalog";
import { useAction } from "@/lib/hooks/useAction";
import { cn } from "@/lib/utils/cn";
import { toEnglishDigits } from "@/lib/utils/digits";
import { formatNumber, formatPrice } from "@/lib/utils/format";
import { salePrice } from "@/lib/utils/offer";
import type { OfferForm as Values } from "@/lib/validation/product";
import { Panel } from "./AdminPage";
import { Fresh, useFormSaved } from "./Fresh";
import { Switch } from "./Switch";
import { Thumb } from "./Thumb";

const HOUR = 3600_000;
/** A moment as a date box shows it, in Dhaka time. */
const toBox = (ms: number) => new Date(ms + 6 * HOUR).toISOString().slice(0, 16);
const LENGTHS = [["24 ঘণ্টা", 24], ["3 দিন", 72], ["7 দিন", 168], ["15 দিন", 360]] as const;

interface Props {
  products: AdminProduct[];
  selected: string[];
  now: number;
}

export const OfferForm = (props: Props) => <Fresh version={String(props.now)}><Form {...props} /></Fresh>;

function Form({ products, selected, now }: Props) {
  const onSaved = useFormSaved();
  const router = useRouter();
  const { run, busy } = useAction();
  const old = products.find((p) => p.id === selected[0])?.offer;
  const keep = old && old.state !== "ended" ? old : null;
  const [v, setV] = useState<Values>({
    products: selected,
    kind: old?.kind ?? "percent",
    value: old ? String(old.value) : "",
    starts: toBox(keep ? Date.parse(keep.starts) : now),
    ends: toBox(keep ? Date.parse(keep.ends) : now + 72 * HOUR),
    countdown: old?.countdown ?? true,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [q, setQ] = useState("");
  const set = (change: Partial<Values>) => setV((x) => ({ ...x, ...change }));
  const value = Number(toEnglishDigits(v.value)) || 0;
  const after = (price: number) => (value > 0 && (v.kind === "amount" || value <= 90) ? salePrice(price, { offer_kind: v.kind, offer_value: value, offer_starts: "1970-01-01", offer_ends: "9999-01-01" }, 1) : price);
  const chosen = new Set(v.products);
  const shown = products.filter((p) => `${p.name} ${p.category} ${p.slug}`.toLowerCase().includes(q.trim().toLowerCase()));
  const allShown = shown.length > 0 && shown.every((p) => chosen.has(p.id));
  const toggle = (ids: string[], on: boolean) => set({ products: on ? [...new Set([...v.products, ...ids])] : v.products.filter((id) => !ids.includes(id)) });
  const replaces = products.filter((p) => chosen.has(p.id) && p.offer && p.offer.state !== "ended" && !selected.includes(p.id)).length;

  return (
    <form
      noValidate
      className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-[repeat(2,minmax(0,1fr))]"
      onSubmit={async (e) => {
        e.preventDefault();
        const r = await run(() => saveOffer(v), "অফার সেভ হয়েছে");
        if (!r.ok) return setErrors(r.fields ?? {});
        onSaved();
        router.push("/admin/offers");
      }}
    >
      <Panel title={`কোন পণ্যে (${formatNumber(v.products.length)}টি বাছাই)`}>
        <div className="relative mb-2">
          <Search className="text-muted absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2" />
          <input type="text" enterKeyHint="search" value={q} onChange={(e) => setQ(e.target.value)} aria-label="পণ্য খুঁজুন" placeholder="নাম বা ক্যাটাগরি" className={inputClass(true)} />
        </div>
        <label className="text-muted flex cursor-pointer items-center gap-3 border-b border-black/5 px-2 py-2 text-sm"><Checkbox checked={allShown} onChange={(e) => toggle(shown.map((p) => p.id), e.target.checked)} /> {q ? "খোঁজে পাওয়া সবগুলো" : "সব পণ্য"}</label>
        <ul className="max-h-[26rem] overflow-y-auto">
          {shown.map((p) => (
            <li key={p.id}>
              <label className="hover:bg-surface flex cursor-pointer items-center gap-3 rounded-xl px-2 py-2">
                <Checkbox checked={chosen.has(p.id)} onChange={(e) => toggle([p.id], e.target.checked)} />
                <Thumb src={p.image} className="h-10 w-10" />
                <span className="min-w-0 flex-1 text-sm"><span className="text-ink block truncate font-medium">{p.name}</span><span className="text-muted text-xs">{p.category}{!p.visible && " · লুকানো"}</span></span>
                <span className="text-right text-sm whitespace-nowrap tabular-nums">{chosen.has(p.id) && after(p.price) < p.price ? <><s className="text-muted text-xs">{formatPrice(p.price)}</s> <strong className="text-emerald-700">{formatPrice(after(p.price))}</strong></> : formatPrice(p.price)}</span>
              </label>
            </li>
          ))}
          {shown.length === 0 && <li className="text-muted py-8 text-center text-sm">কোনো পণ্য পাওয়া যায়নি</li>}
        </ul>
        {errors.products && <p role="alert" className="mt-2 text-sm text-rose-600">{errors.products}</p>}
      </Panel>

      <div className="space-y-5">
        <Panel title="কত ছাড়">
          <Segmented label="ছাড়ের ধরন" value={v.kind} options={[{ value: "percent", label: "শতাংশ (%)" }, { value: "amount", label: "টাকা (৳)" }]} onChange={(kind) => set({ kind })} className="mb-4" />
          <FormField id="o-value" label={v.kind === "percent" ? "কত শতাংশ" : "কত টাকা"} error={errors.value} hint="পণ্যের সব রং আর সাইজে একই ছাড় বসবে"><input id="o-value" inputMode="numeric" placeholder={v.kind === "percent" ? "যেমন: 20" : "যেমন: 100"} value={v.value} onChange={(e) => set({ value: e.target.value })} aria-invalid={!!errors.value} className={inputClass(false)} /></FormField>
        </Panel>
        <Panel title="কত দিন চলবে">
          <div className="mb-4 flex flex-wrap gap-2">
            {LENGTHS.map(([label, hours]) => <button key={label} type="button" onClick={() => { const t = Date.parse(`${v.starts}:00+06:00`); if (!Number.isNaN(t)) set({ ends: toBox(t + hours * HOUR) }); }} className={cn("rounded-full px-4 py-2 text-sm ring-1 transition active:scale-[.97]", Date.parse(v.ends) - Date.parse(v.starts) === hours * HOUR ? "ring-cta text-cta bg-cta/5 font-semibold" : "text-muted bg-white ring-black/10 hover:ring-black/25")}>{label}</button>)}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField id="o-starts" label="শুরু" error={errors.starts}><DateTimePicker id="o-starts" value={v.starts} onChange={(starts) => set({ starts })} invalid={!!errors.starts} placeholder="কখন শুরু হবে" /></FormField>
            <FormField id="o-ends" label="শেষ" error={errors.ends}><DateTimePicker id="o-ends" value={v.ends} onChange={(ends) => set({ ends })} min={v.starts.slice(0, 10)} invalid={!!errors.ends} placeholder="কখন শেষ হবে" /></FormField>
          </div>
          <p className="text-muted mt-2 text-xs">বাংলাদেশ সময়। শুরু আর শেষ নিজে থেকেই হবে।</p>
        </Panel>
        <Panel><Switch label="সাইটে countdown দেখান" hint="হোম পেজ, পণ্যের কার্ড আর পণ্যের পাতায় কত সময় বাকি তা দেখাবে" checked={v.countdown} onChange={(countdown) => set({ countdown })} /></Panel>
        {replaces > 0 && <p className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">বাছাই করা {formatNumber(replaces)}টি পণ্যে আগে থেকেই অফার আছে। সেভ করলে সেগুলোর বদলে এই অফার বসবে।</p>}
        <Button type="submit" variant="cta" disabled={busy} className="w-full sm:w-auto">{busy && <Loader2 className="h-4 w-4 animate-spin" />} অফার সেভ করুন</Button>
      </div>
    </form>
  );
}
