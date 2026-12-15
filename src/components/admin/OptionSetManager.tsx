"use client";

import { AnimatePresence } from "framer-motion";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { FormField, inputClass } from "@/components/ui/FormField";
import { deleteOptionSet, saveOptionSet } from "@/lib/admin/actions/options";
import type { OptionSet } from "@/lib/admin/options";
import { useAction } from "@/lib/hooks/useAction";
import { cn } from "@/lib/utils/cn";
import type { OptionSetForm } from "@/lib/validation/product";
import { Panel } from "./AdminPage";
import { ConfirmDialog } from "./ConfirmDialog";
import { OptionChips } from "./OptionChips";

const KINDS = [
  { kind: "size", title: "সাইজ ও পরিমাণ", add: "নতুন সাইজের তালিকা" },
  { kind: "color", title: "রং", add: "নতুন রঙের তালিকা" },
] as const;

export function OptionSetManager({ sets }: { sets: OptionSet[] }) {
  const { run, busy } = useAction();
  const [edit, setEdit] = useState<OptionSetForm | null>(null);
  const [remove, setRemove] = useState<OptionSet | null>(null);
  const tool = "text-muted hover:text-ink hover:bg-surface rounded-lg p-2";
  return (
    <>
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
        {KINDS.map(({ kind, title, add }) => {
          const mine = sets.filter((s) => s.kind === kind);
          return (
            <Panel key={kind} title={title}>
              <ul aria-label={title} className="divide-y divide-black/5">
                {mine.map((s) => (
                  <li key={s.id} className="flex items-start gap-3 py-4 first:pt-0">
                    <div className="min-w-0 flex-1">
                      <p className="text-ink mb-2 font-semibold">{s.name}</p>
                      <div className="flex flex-wrap gap-1.5">
                        {s.items.map((i) => <span key={i.name} className="bg-surface text-ink flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-sm">{i.hex && <span aria-hidden className="h-3.5 w-3.5 rounded-full ring-1 ring-black/15" style={{ backgroundColor: i.hex }} />}{i.name}</span>)}
                      </div>
                    </div>
                    <div className="flex shrink-0">
                      <button type="button" aria-label={`${s.name} বদলান`} onClick={() => setEdit(s)} className={tool}><Pencil className="h-4 w-4" /></button>
                      <button type="button" aria-label={`${s.name} মুছুন`} onClick={() => setRemove(s)} className={`${tool} text-rose-600`}><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </li>
                ))}
                {mine.length === 0 && <li className="text-muted py-6 text-center text-sm">এখনো কোনো তালিকা নেই</li>}
              </ul>
              <Button type="button" variant="outline" size="sm" className="mt-3" onClick={() => setEdit({ id: null, kind, name: "", items: [] })}><Plus className="h-4 w-4" /> {add}</Button>
            </Panel>
          );
        })}
      </div>
      <AnimatePresence>{edit && <SetDialog initial={edit} known={sets.flatMap((s) => s.items)} onClose={() => setEdit(null)} />}</AnimatePresence>
      <AnimatePresence>{remove && (
        <ConfirmDialog title={`“${remove.name}” মুছবেন?`} confirmLabel="মুছুন" danger busy={busy} onClose={() => setRemove(null)} onConfirm={async () => { await run(() => deleteOptionSet(remove.id), "তালিকা মুছে ফেলা হয়েছে"); setRemove(null); }}>
          শুধু তালিকাটি মুছবে। যে পণ্যগুলোতে এই {remove.kind === "color" ? "রং" : "সাইজ"} আছে, সেগুলো আগের মতোই থাকবে।
        </ConfirmDialog>
      )}</AnimatePresence>
    </>
  );
}

function SetDialog({ initial, known, onClose }: { initial: OptionSetForm; known: OptionSetForm["items"]; onClose: () => void }) {
  const { run, busy } = useAction();
  const [v, setV] = useState(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const items = (change: (old: OptionSetForm["items"]) => OptionSetForm["items"]) => setV((x) => ({ ...x, items: change(x.items) }));
  const save = async () => {
    const r = await run(() => saveOptionSet({ id: v.id, kind: v.kind, name: v.name, items: v.items }), "তালিকা সেভ হয়েছে");
    if (r.ok) onClose();
    else setErrors(r.fields ?? {});
  };
  const problem = Object.entries(errors).find(([k]) => k.startsWith("items"))?.[1];
  return (
    <ConfirmDialog title={v.id ? "তালিকা বদলান" : v.kind === "color" ? "নতুন রঙের তালিকা" : "নতুন সাইজের তালিকা"} confirmLabel="সেভ করুন" busy={busy} onConfirm={save} onClose={onClose}>
      <div className={cn("space-y-4 pt-2", v.kind === "color" && "sm:min-h-[30rem]")}>
        <FormField id="o-name" label="তালিকার নাম" error={errors.name}><input id="o-name" placeholder={v.kind === "color" ? "যেমন: বোরকার রং" : "যেমন: জুতার সাইজ"} value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} aria-invalid={!!errors.name} className={inputClass(false)} /></FormField>
        <div>
          <p className="text-navy mb-1.5 text-sm font-semibold">{v.kind === "color" ? "রংগুলো" : "সাইজগুলো"}</p>
          <OptionChips
            kind={v.kind} items={v.items} known={known}
            onAdd={(more) => items((old) => more.reduce((list, m) => (list.some((x) => x.name.toLowerCase() === m.name.toLowerCase()) ? list : [...list, m]), old))}
            onRename={(from, to) => items((old) => old.map((x) => (x.name === from ? { ...x, name: to } : x)))}
            onRecolor={(name, hex) => items((old) => old.map((x) => (x.name === name ? { ...x, hex } : x)))}
            onRemove={(name) => items((old) => old.filter((x) => x.name !== name))}
            onMove={(name) => items((old) => { const i = old.findIndex((x) => x.name === name); const n = [...old]; if (i > 0) [n[i - 1], n[i]] = [n[i], n[i - 1]]; return n; })}
          />
          {problem && <p role="alert" className="mt-2 text-sm text-rose-600">{problem}</p>}
          <p className="mt-2 text-xs">কমা দিয়ে একসাথে কয়েকটি লেখা যায়। তালিকা বদলালে আগের পণ্যগুলো বদলাবে না।</p>
        </div>
      </div>
    </ConfirmDialog>
  );
}
