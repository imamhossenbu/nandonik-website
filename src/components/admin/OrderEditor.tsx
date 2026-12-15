"use client";

import Image from "next/image";
import { Loader2, Pencil, Trash2, Undo2 } from "lucide-react";
import { useState } from "react";
import { LocationPicker } from "@/components/checkout/LocationPicker";
import { Button } from "@/components/ui/Button";
import { FormField, inputClass } from "@/components/ui/FormField";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { editOrder } from "@/lib/admin/actions/orders";
import { useAction } from "@/lib/hooks/useAction";
import { cn } from "@/lib/utils/cn";
import { formatPrice } from "@/lib/utils/format";
import type { Order } from "@/types";

/** Corrections after the confirmation call. `children` is the read-only view. */
export function OrderEditor({ order, children }: { order: Order; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  if (open) return <EditForm order={order} onClose={() => setOpen(false)} />;
  return (
    <>
      {children}
      <Button variant="outline" size="sm" className="mt-4" onClick={() => setOpen(true)}><Pencil className="h-4 w-4" /> তথ্য বা পরিমাণ বদলান</Button>
    </>
  );
}

function EditForm({ order, onClose }: { order: Order; onClose: () => void }) {
  const { run, busy } = useAction();
  const [v, setV] = useState({ customerName: order.customerName, phone: order.phone, district: order.district, upazila: order.upazila ?? "", address: order.address });
  const [qty, setQty] = useState<Record<string, number>>(() => Object.fromEntries(order.items.map((i) => [i.id, i.qty])));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const set = (change: Partial<typeof v>) => setV((x) => ({ ...x, ...change }));
  const subtotal = order.items.reduce((n, i) => n + i.price * qty[i.id!], 0);

  const save = async () => {
    const r = await run(() => editOrder(order.id, { ...v, items: order.items.map((i) => ({ id: i.id!, qty: qty[i.id!] })) }), "অর্ডার আপডেট হয়েছে");
    if (r.ok) onClose();
    else setErrors(r.fields ?? {});
  };

  return (
    <form noValidate onSubmit={(e) => { e.preventDefault(); save(); }} className="space-y-5">
      <ul className="space-y-3">
        {order.items.map((i) => {
          const n = qty[i.id!];
          return (
            <li key={i.id} className="flex items-center gap-3">
              <span className={cn("bg-surface relative h-12 w-12 shrink-0 overflow-hidden rounded-lg", n === 0 && "opacity-40")}><Image src={i.image} alt="" fill sizes="48px" className="object-cover" /></span>
              <span className={cn("min-w-0 flex-1 text-sm", n === 0 && "text-muted line-through")}>
                <span className="block truncate font-medium">{i.name}</span>
                <span className="text-muted text-xs">{i.variantLabel && `${i.variantLabel} · `}{formatPrice(i.price)}</span>
              </span>
              {n === 0 ? (
                <Button type="button" variant="ghost" size="sm" onClick={() => setQty((q) => ({ ...q, [i.id!]: i.qty }))}><Undo2 className="h-4 w-4" /> ফেরত আনুন</Button>
              ) : (
                <>
                  <QuantityStepper size="sm" value={n} max={9999} onChange={(x) => setQty((q) => ({ ...q, [i.id!]: x }))} />
                  <button type="button" aria-label={`${i.name} বাদ দিন`} onClick={() => setQty((q) => ({ ...q, [i.id!]: 0 }))} className="rounded-lg p-2 text-rose-600 hover:bg-rose-50"><Trash2 className="h-4 w-4" /></button>
                </>
              )}
            </li>
          );
        })}
      </ul>
      <p className="text-muted border-t border-black/5 pt-3 text-right text-sm">নতুন সাবটোটাল <strong className="text-ink ml-2 text-base">{formatPrice(subtotal)}</strong></p>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField id="e-name" label="নাম" error={errors.customerName}><input id="e-name" placeholder="ক্রেতার পুরো নাম" value={v.customerName} onChange={(e) => set({ customerName: e.target.value })} className={inputClass(false)} /></FormField>
        <FormField id="e-phone" label="মোবাইল নম্বর" error={errors.phone}><input id="e-phone" placeholder="01XXXXXXXXX" type="tel" value={v.phone} onChange={(e) => set({ phone: e.target.value })} className={inputClass(false)} /></FormField>
      </div>
      <LocationPicker district={v.district} upazila={v.upazila} districtError={errors.district} upazilaError={errors.upazila} onDistrictChange={(district) => set(district === v.district ? {} : { district, upazila: "" })} onUpazilaChange={(upazila) => set({ upazila })} />
      <FormField id="e-address" label="পূর্ণ ঠিকানা" error={errors.address} hint="জেলা বদলালে ডেলিভারি চার্জ নতুন করে বসবে"><textarea id="e-address" placeholder="বাড়ি, রাস্তা, এলাকা" rows={2} value={v.address} onChange={(e) => set({ address: e.target.value })} className={inputClass(false, "resize-none")} /></FormField>
      <div className="flex gap-2">
        <Button type="submit" variant="cta" disabled={busy}>{busy && <Loader2 className="h-4 w-4 animate-spin" />} সেভ করুন</Button>
        <Button type="button" variant="ghost" disabled={busy} onClick={onClose}>থাক</Button>
      </div>
    </form>
  );
}
