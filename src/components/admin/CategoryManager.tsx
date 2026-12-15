"use client";

import { AnimatePresence } from "framer-motion";
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { FormField, inputClass } from "@/components/ui/FormField";
import { deleteCategory, saveCategory, sortCategories } from "@/lib/admin/actions/catalog";
import type { AdminCategory } from "@/lib/admin/catalog";
import { useAction } from "@/lib/hooks/useAction";
import { cn } from "@/lib/utils/cn";
import { formatNumber } from "@/lib/utils/format";
import type { CategoryForm } from "@/lib/validation/product";
import { AdminPage, panel } from "./AdminPage";
import { ConfirmDialog } from "./ConfirmDialog";
import { ImageUploader } from "./ImageUploader";
import { OfferPill } from "./OfferPill";
import { Switch } from "./Switch";
import { Thumb } from "./Thumb";

const EMPTY: CategoryForm = { id: null, name: "", slug: "", image: "", isVisible: true };

export function CategoryManager({ categories }: { categories: AdminCategory[] }) {
  const { run, busy } = useAction();
  const [edit, setEdit] = useState<CategoryForm | null>(null);
  const [remove, setRemove] = useState<AdminCategory | null>(null);
  const swap = (i: number, j: number) => {
    const ids = categories.map((c) => c.id);
    [ids[i], ids[j]] = [ids[j], ids[i]];
    run(() => sortCategories(ids));
  };
  const tool = "text-muted hover:text-ink hover:bg-surface rounded-lg p-2 disabled:opacity-30";
  return (
    <AdminPage title="ক্যাটাগরি" actions={<Button variant="cta" onClick={() => setEdit(EMPTY)}><Plus className="h-4 w-4" /> নতুন ক্যাটাগরি</Button>}>
      <ul aria-label="ক্যাটাগরি তালিকা" className={cn(panel, "divide-y divide-black/5")}>
        {categories.map((c, i) => (
          <li key={c.id} className="flex items-center gap-3 p-3 sm:px-5">
            <Thumb src={c.image} className="h-14 w-14" />
            <div className="min-w-0 flex-1">
              <p className="text-ink flex items-center gap-2 font-semibold"><span className="truncate">{c.name}</span>{!c.visible && <OfferPill state="ended">লুকানো</OfferPill>}</p>
              <p className="text-muted truncate text-xs">{formatNumber(c.products)}টি পণ্য · <span className="font-latin">/category/{c.slug}</span></p>
            </div>
            <div className="flex shrink-0">
              <button type="button" aria-label={`${c.name} ওপরে নিন`} disabled={busy || i === 0} onClick={() => swap(i, i - 1)} className={tool}><ArrowUp className="h-4 w-4" /></button>
              <button type="button" aria-label={`${c.name} নিচে নিন`} disabled={busy || i === categories.length - 1} onClick={() => swap(i, i + 1)} className={tool}><ArrowDown className="h-4 w-4" /></button>
              <button type="button" aria-label={`${c.name} বদলান`} onClick={() => setEdit({ id: c.id, name: c.name, slug: c.slug, image: c.image, isVisible: c.visible })} className={tool}><Pencil className="h-4 w-4" /></button>
              <button type="button" aria-label={`${c.name} মুছুন`} onClick={() => setRemove(c)} className={cn(tool, "text-rose-600")}><Trash2 className="h-4 w-4" /></button>
            </div>
          </li>
        ))}
        {categories.length === 0 && <li className="text-muted py-12 text-center text-sm">এখনো কোনো ক্যাটাগরি নেই</li>}
      </ul>
      <AnimatePresence>{edit && <CategoryDialog initial={edit} onClose={() => setEdit(null)} />}</AnimatePresence>
      <AnimatePresence>{remove && (
        <ConfirmDialog
          title={`“${remove.name}” মুছবেন?`} confirmLabel="মুছুন" danger busy={busy} blocked={remove.products > 0} onClose={() => setRemove(null)}
          onConfirm={async () => { await run(() => deleteCategory(remove.id), "ক্যাটাগরি মুছে ফেলা হয়েছে"); setRemove(null); }}
        >
          {remove.products > 0 ? `এতে ${formatNumber(remove.products)}টি পণ্য আছে। আগে পণ্যগুলো অন্য ক্যাটাগরিতে নিন, অথবা ক্যাটাগরিটি লুকিয়ে রাখুন।` : "এটি আর ফেরানো যাবে না।"}
        </ConfirmDialog>
      )}</AnimatePresence>
    </AdminPage>
  );
}

function CategoryDialog({ initial, onClose }: { initial: CategoryForm; onClose: () => void }) {
  const { run, busy } = useAction();
  const [v, setV] = useState(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [uploading, setUploading] = useState(false);
  const save = async () => {
    const r = await run(() => saveCategory(v), "ক্যাটাগরি সেভ হয়েছে");
    if (r.ok) onClose();
    else setErrors(r.fields ?? {});
  };
  return (
    <ConfirmDialog title={initial.id ? "ক্যাটাগরি বদলান" : "নতুন ক্যাটাগরি"} confirmLabel="সেভ করুন" busy={busy} blocked={uploading} onConfirm={save} onClose={onClose}>
      <div className="space-y-4 pt-2">
        <FormField id="c-name" label="নাম" error={errors.name}><input id="c-name" placeholder="যেমন: আতর" value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} aria-invalid={!!errors.name} className={inputClass(false)} /></FormField>
        <FormField id="c-slug" label="লিংকের নাম" error={errors.slug} hint={initial.id ? "বদলালে আগের লিংক আর কাজ করবে না" : "ইংরেজিতে, যেমন honey"}><input id="c-slug" placeholder="attar" value={v.slug} onChange={(e) => setV({ ...v, slug: e.target.value })} aria-invalid={!!errors.slug} className={inputClass(false)} /></FormField>
        <div>
          <p className="text-navy mb-1.5 text-sm font-semibold">ছবি</p>
          <ImageUploader max={1} images={v.image ? [v.image] : []} onBusy={setUploading} onChange={(change) => setV((x) => ({ ...x, image: change(x.image ? [x.image] : [])[0] ?? "" }))} />
        </div>
        <Switch label="দোকানে দেখান" hint="লুকালে এর পণ্যগুলোও দোকানে দেখাবে না" checked={v.isVisible} onChange={(isVisible) => setV({ ...v, isVisible })} />
      </div>
    </ConfirmDialog>
  );
}
