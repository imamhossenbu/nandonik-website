"use client";

import { AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, Trash2 } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/Button";
import { FormField, inputClass } from "@/components/ui/FormField";
import { deleteProduct, saveProduct } from "@/lib/admin/actions/catalog";
import { useAction } from "@/lib/hooks/useAction";
import { cn } from "@/lib/utils/cn";
import { uuid } from "@/lib/utils/uuid";
import type { ProductForm as Values } from "@/lib/validation/product";
import { Panel } from "./AdminPage";
import { ConfirmDialog } from "./ConfirmDialog";
import { ImageUploader } from "./ImageUploader";
import { Switch } from "./Switch";
import { newVariant, VariantEditor } from "./VariantEditor";

export const EMPTY_PRODUCT: Values = {
  id: null, newId: null, version: null, name: "", slug: "", categoryId: "", description: "", images: [], variantType: null, basePrice: "", compareAtPrice: "", stock: "", seenStock: 0,
  lowAt: "5", isFeatured: false, isNew: true, isVisible: true, variants: [],
};
const TYPES = [[null, "একটাই, কোনো অপশন নেই"], ["size", "সাইজ বা পরিমাণ আছে"], ["color", "রং আছে"]] as const;

export function ProductForm({ initial, categories, offer }: { initial: Values; categories: { id: string; name: string }[]; offer?: React.ReactNode }) {
  const router = useRouter();
  const { run, busy } = useAction();
  const [v, setV] = useState(initial);
  const [newId] = useState(uuid);
  // The form stays on screen until the next page is ready; it must not be sent again.
  const [saved, setSaved] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [uploading, setUploading] = useState(false);
  const [removing, setRemoving] = useState(false);
  const set = (change: Partial<Values>) => setV((x) => ({ ...x, ...change }));
  const box = (key: "name" | "slug" | "basePrice" | "compareAtPrice" | "stock" | "lowAt", numeric = true) => ({
    id: `p-${key}`, value: v[key], "aria-invalid": !!errors[key], className: inputClass(false), ...(numeric && { inputMode: "numeric" as const }),
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => set({ [key]: e.target.value }),
  });

  const save = async () => {
    const r = await run(() => saveProduct({ ...v, newId: v.id ? null : newId }), v.id ? "পণ্য আপডেট হয়েছে" : "পণ্য যোগ হয়েছে");
    if (r.ok) {
      setSaved(true);
      return router.push("/admin/products");
    }
    setErrors(r.fields ?? {});
    requestAnimationFrame(() => document.querySelector("[aria-invalid=true], form [role=alert]")?.scrollIntoView({ block: "center", behavior: "smooth" }));
  };
  const remove = async () => {
    const r = await run(() => deleteProduct(v.id!));
    setRemoving(false);
    if (!r.ok) return;
    toast.success(r.data.hidden ? "এই পণ্যের অর্ডার আছে, তাই মোছা হয়নি, দোকান থেকে লুকানো হয়েছে" : "পণ্য মুছে ফেলা হয়েছে");
    router.push("/admin/products");
  };

  return (
    <form noValidate onSubmit={(e) => { e.preventDefault(); save(); }} className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="space-y-5">
        <Panel title="পণ্যের তথ্য">
          <div className="space-y-4">
            <FormField id="p-name" label="নাম" error={errors.name}><input {...box("name", false)} /></FormField>
            <FormField id="p-description" label="বিবরণ" optional error={errors.description} hint="• দিয়ে শুরু করা লাইনগুলো টিক চিহ্নের তালিকা হয়ে দেখাবে">
              <textarea id="p-description" rows={6} value={v.description} onChange={(e) => set({ description: e.target.value })} className={inputClass(false)} />
            </FormField>
          </div>
        </Panel>
        <Panel title="ছবি">
          <ImageUploader images={v.images} onChange={(change) => setV((x) => ({ ...x, images: change(x.images) }))} onBusy={setUploading} error={errors.images ?? errors["images.0"]} />
        </Panel>
        <Panel title="দাম ও স্টক">
          <div role="radiogroup" aria-label="অপশন" className="mb-4 flex flex-wrap gap-2">
            {TYPES.map(([type, label]) => (
              <button
                key={label}
                type="button"
                role="radio"
                aria-checked={v.variantType === type}
                onClick={() => set({ variantType: type, variants: type === null ? v.variants : v.variants.length ? v.variants.map((x) => ({ ...x, colorHex: type === "color" ? (x.colorHex ?? "#1f2937") : null })) : [{ ...newVariant(type), price: v.basePrice, compareAtPrice: v.compareAtPrice }] })}
                className={cn("rounded-full px-4 py-2 text-sm ring-1", v.variantType === type ? "bg-cta ring-cta font-semibold text-white" : "text-muted bg-white ring-black/10 hover:ring-black/25")}
              >
                {label}
              </button>
            ))}
          </div>
          {v.variantType ? (
            <VariantEditor type={v.variantType} variants={v.variants} images={v.images} errors={errors} onChange={(variants) => set({ variants })} />
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              <FormField id="p-basePrice" label="দাম (৳)" error={errors.basePrice}><input {...box("basePrice")} /></FormField>
              <FormField id="p-compareAtPrice" label="আগের দাম" optional error={errors.compareAtPrice} hint="দিলে কাটা দাম দেখাবে"><input {...box("compareAtPrice")} /></FormField>
              <FormField id="p-stock" label="স্টক" error={errors.stock}><input {...box("stock")} /></FormField>
            </div>
          )}
        </Panel>
      </div>

      <div className="space-y-5 lg:sticky lg:top-6">
        <Panel title="কোথায় দেখাবে">
          <FormField id="p-category" label="ক্যাটাগরি" error={errors.categoryId}>
            <select id="p-category" value={v.categoryId} onChange={(e) => set({ categoryId: e.target.value })} aria-invalid={!!errors.categoryId} className={inputClass(false)}>
              <option value="">বেছে নিন</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </FormField>
          <div className="mt-3 divide-y divide-black/5">
            <Switch label="দোকানে দেখান" checked={v.isVisible} onChange={(isVisible) => set({ isVisible })} />
            <Switch label="নতুন পণ্য" hint="“নতুন” লেখা থাকবে, হোম পেজের নতুন পণ্যে আসবে" checked={v.isNew} onChange={(isNew) => set({ isNew })} />
            <Switch label="ফিচার্ড" hint="সাজেশনে আগে দেখাবে" checked={v.isFeatured} onChange={(isFeatured) => set({ isFeatured })} />
          </div>
        </Panel>
        {offer && <Panel title="অফার">{offer}</Panel>}
        <Panel title="আরও">
          <div className="space-y-4">
            <FormField id="p-lowAt" label="স্টক কত হলে সতর্ক করব" error={errors.lowAt}><input {...box("lowAt")} /></FormField>
            <FormField id="p-slug" label="লিংকের নাম" optional error={errors.slug} hint="ইংরেজিতে, যেমন red-umbrella। খালি রাখলে নিজে থেকে বসবে"><input {...box("slug", false)} /></FormField>
          </div>
        </Panel>
        <div className="flex flex-wrap items-center gap-2">
          <Button type="submit" variant="cta" disabled={busy || uploading || saved} className="flex-1">{(busy || uploading) && <Loader2 className="h-4 w-4 animate-spin" />} {uploading ? "ছবি আপলোড হচ্ছে" : "সেভ করুন"}</Button>
          <Link href="/admin/products" className="text-muted hover:text-ink px-3 py-2 text-sm">থাক</Link>
          {v.id && <button type="button" aria-label="পণ্য মুছুন" onClick={() => setRemoving(true)} className="rounded-xl p-2.5 text-rose-600 hover:bg-rose-50"><Trash2 className="h-5 w-5" /></button>}
        </div>
      </div>
      <AnimatePresence>{removing && (
        <ConfirmDialog title="পণ্যটি মুছবেন?" confirmLabel="মুছুন" danger busy={busy} onConfirm={remove} onClose={() => setRemoving(false)}>
          এই পণ্যের কোনো অর্ডার থাকলে এটি মোছা হবে না, শুধু দোকান থেকে লুকানো হবে।
        </ConfirmDialog>
      )}</AnimatePresence>
    </form>
  );
}
