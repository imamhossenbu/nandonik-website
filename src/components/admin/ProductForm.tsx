"use client";

import { AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, Trash2 } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/Button";
import { Combobox } from "@/components/ui/Combobox";
import { FormField, inputClass } from "@/components/ui/FormField";
import { Segmented } from "@/components/ui/Segmented";
import { deleteProduct, saveProduct } from "@/lib/admin/actions/catalog";
import type { OptionSet } from "@/lib/admin/options";
import { useAction } from "@/lib/hooks/useAction";
import { uuid } from "@/lib/utils/uuid";
import { switchType } from "@/lib/utils/variants";
import type { ProductForm as Values } from "@/lib/validation/product";
import { Panel } from "./AdminPage";
import { ConfirmDialog } from "./ConfirmDialog";
import { Fresh, useFormSaved } from "./Fresh";
import { ImageUploader } from "./ImageUploader";
import { Switch } from "./Switch";
import { VariantEditor } from "./VariantEditor";

export const EMPTY_PRODUCT: Values = {
  id: null, newId: null, version: null, name: "", slug: "", categoryId: "", description: "", images: [], variantType: null, basePrice: "", compareAtPrice: "", stock: "", seenStock: 0,
  lowAt: "5", isFeatured: false, isNew: true, isVisible: true, variants: [],
};
const TYPES = [{ value: "none", label: "অপশন নেই" }, { value: "size", label: "সাইজ বা পরিমাণ" }, { value: "color", label: "রং" }, { value: "both", label: "রং ও সাইজ দুটোই" }] as const;
const HINTS = { name: "যেমন: প্রিমিয়াম মাস্ক আতর", slug: "red-umbrella", basePrice: "যেমন: 550", compareAtPrice: "যেমন: 700", stock: "যেমন: 20", lowAt: "যেমন: 5" };

interface Props {
  initial: Values;
  categories: { id: string; name: string }[];
  /** The owner's lists of sizes and colours. */
  sets?: OptionSet[];
  offer?: React.ReactNode;
}

export const ProductForm = (props: Props) => <Fresh version={props.initial.version}><Form {...props} /></Fresh>;

function Form({ initial, categories, sets = [], offer }: Props) {
  const onSaved = useFormSaved();
  const router = useRouter();
  const { run, busy } = useAction();
  const [v, setV] = useState(initial);
  const [newId] = useState(uuid);
  // The form stays on screen until the next page is ready; it must not be sent again.
  const [saved, setSaved] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [uploading, setUploading] = useState(false);
  const [removing, setRemoving] = useState(false);
  // What each kind of option held, so trying another kind loses nothing.
  const [held, setHeld] = useState<Partial<Record<string, Values["variants"]>>>({});
  const set = (change: Partial<Values>) => setV((x) => ({ ...x, ...change }));
  const box = (key: "name" | "slug" | "basePrice" | "compareAtPrice" | "stock" | "lowAt", numeric = true) => ({
    id: `p-${key}`, placeholder: HINTS[key], value: v[key], "aria-invalid": !!errors[key], className: inputClass(false), ...(numeric && { inputMode: "numeric" as const }),
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => set({ [key]: e.target.value }),
  });

  const save = async () => {
    const r = await run(() => saveProduct({ ...v, newId: v.id ? null : newId }), v.id ? "পণ্য আপডেট হয়েছে" : "পণ্য যোগ হয়েছে");
    if (r.ok) {
      setSaved(true);
      onSaved();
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
    <form noValidate onSubmit={(e) => { e.preventDefault(); save(); }} className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="space-y-5">
        <Panel title="পণ্যের তথ্য">
          <div className="space-y-4">
            <FormField id="p-name" label="নাম" error={errors.name}><input {...box("name", false)} /></FormField>
            <FormField id="p-description" label="বিবরণ" optional error={errors.description} hint="• দিয়ে শুরু করা লাইনগুলো টিক চিহ্নের তালিকা হয়ে দেখাবে">
              <textarea id="p-description" rows={6} placeholder={"পণ্যটি কেমন, কাদের জন্য, কী দিয়ে তৈরি\n• সারা দিন থাকে\n• অ্যালকোহলমুক্ত"} value={v.description} onChange={(e) => set({ description: e.target.value })} className={inputClass(false, "min-h-40")} />
            </FormField>
          </div>
        </Panel>
        <Panel title="ছবি">
          <ImageUploader images={v.images} onChange={(change) => setV((x) => ({ ...x, images: change(x.images) }))} onBusy={setUploading} error={errors.images ?? errors["images.0"]} />
        </Panel>
        <Panel title="দাম ও স্টক">
          <Segmented
            label="অপশন"
            className="mb-5"
            value={v.variantType ?? "none"}
            options={TYPES}
            onChange={(picked) => {
              const type = picked === "none" ? null : picked;
              if (type === v.variantType) return;
              if (v.variantType) setHeld({ ...held, [v.variantType]: v.variants });
              setErrors({});
              set({ variantType: type, variants: type === null ? [] : (held[type] ?? switchType(v.variants, type)) });
            }}
          />
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            <FormField id="p-basePrice" label={v.variantType ? "সবগুলোর দাম (৳)" : "দাম (৳)"} error={errors.basePrice}><input {...box("basePrice")} /></FormField>
            <FormField id="p-compareAtPrice" label="আগের দাম" optional error={errors.compareAtPrice} hint={v.variantType ? undefined : "দিলে কাটা দাম দেখাবে"}><input {...box("compareAtPrice")} /></FormField>
            <FormField id="p-stock" label={v.variantType ? "প্রতিটির স্টক" : "স্টক"} error={errors.stock}><input {...box("stock")} /></FormField>
          </div>
          {v.variantType && (
            <VariantEditor
              key={v.variantType}
              type={v.variantType} variants={v.variants} saved={initial.variants} images={v.images} sets={sets} errors={errors}
              common={{ price: v.basePrice, compareAtPrice: v.compareAtPrice, stock: v.stock }}
              onChange={(variants) => set({ variants })}
            />
          )}
        </Panel>
      </div>

      <div className="space-y-5 lg:sticky lg:top-6">
        <Panel title="কোথায় দেখাবে">
          <FormField id="p-category" label="ক্যাটাগরি" error={errors.categoryId}>
            <Combobox id="p-category" label="ক্যাটাগরি" value={v.categoryId} invalid={!!errors.categoryId} options={categories.map((c) => ({ value: c.id, label: c.name }))} placeholder="ক্যাটাগরি বেছে নিন" onChange={(categoryId) => set({ categoryId })} />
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
