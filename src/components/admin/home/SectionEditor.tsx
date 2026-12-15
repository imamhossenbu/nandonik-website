"use client";

import { AnimatePresence, motion, Reorder, useDragControls } from "framer-motion";
import { ArrowDown, ArrowUp, ChevronDown, GripVertical, Loader2, Plus, RotateCcw, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Combobox, type ComboOption } from "@/components/ui/Combobox";
import { FormField, inputClass } from "@/components/ui/FormField";
import { Segmented } from "@/components/ui/Segmented";
import { resetSection, saveSection } from "@/lib/admin/actions/content";
import { DEFAULTS } from "@/lib/content/defaults";
import { blank, SECTIONS, type ContentField, type SectionKey } from "@/lib/content/fields";
import { useAction } from "@/lib/hooks/useAction";
import { cn } from "@/lib/utils/cn";
import { formatNumber } from "@/lib/utils/format";
import { uuid } from "@/lib/utils/uuid";
import { panel } from "../AdminPage";
import { ConfirmDialog } from "../ConfirmDialog";
import { Fold } from "../Filters";
import { Switch } from "../Switch";
import { Thumb } from "../Thumb";
import { IconInput, LinkInput, PhotoInput } from "./inputs";

type Data = Record<string, unknown>;
/** A list item with a name of its own, so it can be moved. The server drops `_k`. */
type Item = Data & { _k: string };
type Banner = { src: string; edges: [string, string] };

interface Props {
  section: SectionKey;
  initial: Data;
  /** Something other than the starting text is stored. */
  changed: boolean;
  links: ComboOption[];
  categories: ComboOption[];
}

const withKeys = (fields: ContentField[], data: Data): Data =>
  Object.fromEntries(fields.map((f) => [f.name, f.kind === "list" ? (data[f.name] as Data[]).map((x, i) => ({ ...withKeys(f.fields, x), _k: `i${i}` })) : data[f.name]]));

/** A form drawn from the field list of one section. */
export function SectionEditor({ section, initial, changed, links, categories }: Props) {
  const { fields } = SECTIONS[section];
  const { run, busy } = useAction();
  const [saved, setSaved] = useState(() => withKeys(fields, initial));
  const [v, setV] = useState(saved);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [uploads, setUploads] = useState(0);
  const [asking, setAsking] = useState(false);
  const [own, setOwn] = useState(changed);
  const dirty = JSON.stringify(v) !== JSON.stringify(saved);

  useEffect(() => {
    if (!dirty) return;
    const stay = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", stay);
    return () => window.removeEventListener("beforeunload", stay);
  }, [dirty]);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const sent = v;
    const r = await run(() => saveSection(section, sent), "সেভ হয়েছে, দোকানে দেখা যাচ্ছে");
    setErrors(r.ok ? {} : (r.fields ?? {}));
    if (r.ok) {
      setSaved(sent);
      setOwn(true);
    }
  };
  const reset = async () => {
    const r = await run(() => resetSection(section), "শুরুর লেখা ফিরে এসেছে");
    setAsking(false);
    if (!r.ok) return;
    const start = withKeys(fields, DEFAULTS[section] as Data);
    setSaved(start);
    setV(start);
    setErrors({});
    setOwn(false);
  };
  const tools: Tools = { errors, links, categories, onBusy: (b) => setUploads((n) => n + (b ? 1 : -1)), onMoved: () => setErrors({}) };

  return (
    <form noValidate onSubmit={save} className="max-w-3xl space-y-5">
      <div className={cn(panel, "space-y-5 p-4 sm:p-6")}>
        {fields.map((f) => <Field key={f.name} f={f} path={f.name} value={v[f.name]} tools={tools} onChange={(change) => setV((x) => ({ ...x, [f.name]: change(x[f.name]) }))} />)}
      </div>
      <div className="sticky bottom-20 z-20 flex flex-wrap items-center gap-3 rounded-2xl bg-white/90 p-3 shadow-pop ring-1 ring-black/5 backdrop-blur lg:bottom-4">
        <Button type="submit" variant="cta" disabled={!dirty || busy || uploads > 0}>{busy && <Loader2 className="h-4 w-4 animate-spin" />} সেভ করুন</Button>
        {dirty && <Button type="button" variant="ghost" disabled={busy || uploads > 0} onClick={() => { setV(saved); setErrors({}); }}>বদল বাদ দিন</Button>}
        <p aria-live="polite" className={cn("text-sm", dirty ? "text-amber-700" : "text-muted")}>{uploads > 0 ? "ছবি আপলোড হচ্ছে…" : dirty ? "এখনো সেভ হয়নি" : "সব সেভ করা আছে"}</p>
        {own && <button type="button" onClick={() => setAsking(true)} className="text-muted hover:text-ink ml-auto flex items-center gap-1.5 text-sm"><RotateCcw className="h-4 w-4" /> শুরুর লেখায় ফিরুন</button>}
      </div>
      <AnimatePresence>{asking && <ConfirmDialog title="শুরুর লেখায় ফিরবেন?" confirmLabel="ফিরিয়ে আনুন" danger busy={busy} onConfirm={reset} onClose={() => setAsking(false)}>এই অংশে আপনার লেখা ও ছবি মুছে যাবে, সাইটের প্রথম লেখাগুলো ফিরে আসবে।</ConfirmDialog>}</AnimatePresence>
    </form>
  );
}

interface Tools {
  errors: Record<string, string>;
  links: ComboOption[];
  categories: ComboOption[];
  onBusy: (busy: boolean) => void;
  /** Items moved, so messages tied to a position no longer fit. */
  onMoved: () => void;
}
interface FieldProps {
  f: ContentField;
  /** Where it is in the section, as the server names it: "items.2.q". */
  path: string;
  value: unknown;
  tools: Tools;
  onChange: (change: (old: unknown) => unknown) => void;
}

function Field({ f, path, value, tools, onChange }: FieldProps) {
  const id = `e-${path}`;
  const set = (x: unknown) => onChange(() => x);
  const error = tools.errors[path] ?? (f.kind === "banner" ? tools.errors[`${path}.src`] : undefined);
  if (f.kind === "list") return <List f={f} path={path} items={value as Item[]} tools={tools} onChange={onChange as ListProps["onChange"]} />;
  if (f.kind === "switch") return <Switch label={f.label} hint={f.hint} checked={value as boolean} onChange={set} />;

  const input = () => {
    switch (f.kind) {
      case "text": return <input id={id} value={value as string} maxLength={f.max} placeholder={f.placeholder} onChange={(e) => set(e.target.value)} aria-invalid={!!error} className={inputClass(false)} />;
      case "area": return <textarea id={id} rows={3} value={value as string} maxLength={f.max} placeholder={f.placeholder} onChange={(e) => set(e.target.value)} aria-invalid={!!error} className={inputClass(false, "min-h-24")} />;
      case "link": return <LinkInput id={id} label={f.label} value={value as string} invalid={!!error} options={tools.links} onChange={set} />;
      case "category": return <Combobox id={id} label={f.label} value={value as string} invalid={!!error} options={tools.categories} placeholder="ক্যাটাগরি বেছে নিন" onChange={set} />;
      case "icon": return <IconInput label={f.label} value={value as string} onChange={set} />;
      case "image": return <PhotoInput label={f.label} src={value as string} onBusy={tools.onBusy} onChange={set} />;
      case "banner": return <PhotoInput wide label={f.label} src={(value as Banner).src} onBusy={tools.onBusy} onChange={(src, edges) => set({ src, edges: edges ?? (value as Banner).edges })} />;
      case "choice": return <Segmented label={f.label} value={value as string} options={f.options} onChange={set} />;
    }
  };
  return <FormField id={id} label={f.label} hint={f.hint} error={error} optional={f.kind === "text" || f.kind === "area" ? f.optional : undefined}>{input()}</FormField>;
}

interface ListProps {
  f: Extract<ContentField, { kind: "list" }>;
  path: string;
  items: Item[];
  tools: Tools;
  onChange: (change: (old: Item[]) => Item[]) => void;
}

function List({ f, path, items, tools, onChange }: ListProps) {
  const [open, setOpen] = useState<string | null>(null);
  const arrange = (change: (old: Item[]) => Item[]) => {
    tools.onMoved();
    onChange(change);
  };
  const move = (from: number, to: number) => arrange((list) => {
    const next = [...list];
    next.splice(to, 0, ...next.splice(from, 1));
    return next;
  });
  const add = () => {
    const item = { ...blank(f.fields), _k: uuid() } as Item;
    onChange((list) => [...list, item]);
    setOpen(item._k);
  };
  const error = tools.errors[path];
  return (
    <div>
      <p className="text-navy mb-2 text-sm font-semibold">{f.label} <span className="text-muted font-normal">{formatNumber(items.length)}টি</span></p>
      {f.hint && <p className="text-muted -mt-1 mb-2 text-xs">{f.hint}</p>}
      <Reorder.Group axis="y" aria-label={f.label} values={items.map((x) => x._k)} onReorder={(keys: string[]) => arrange((list) => keys.map((k) => list.find((x) => x._k === k)!))} className="space-y-2.5">
        <AnimatePresence initial={false}>
          {items.map((item, i) => (
            <ListItem key={item._k} f={f} path={`${path}.${i}`} item={item} index={i} count={items.length} open={open === item._k} tools={tools} onToggle={() => setOpen(open === item._k ? null : item._k)} onMove={(to) => move(i, to)} onRemove={() => arrange((list) => list.filter((x) => x._k !== item._k))} onChange={(name, change) => onChange((list) => list.map((x) => (x._k === item._k ? { ...x, [name]: change(x[name]) } : x)))} />
          ))}
        </AnimatePresence>
      </Reorder.Group>
      {error && <p role="alert" className="mt-2 text-sm text-rose-600">{error}</p>}
      {items.length < f.maxItems
        ? <button type="button" onClick={add} className="border-navy/20 text-cta hover:border-cta hover:bg-cta/5 mt-2.5 flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed py-3 text-sm font-semibold transition"><Plus className="h-4 w-4" /> আরেকটি {f.item} যোগ করুন</button>
        : <p className="text-muted mt-2 text-xs">সর্বোচ্চ {formatNumber(f.maxItems)}টি রাখা যায়</p>}
    </div>
  );
}

interface ItemProps {
  f: ListProps["f"];
  path: string;
  item: Item;
  index: number;
  count: number;
  open: boolean;
  tools: Tools;
  onToggle: () => void;
  onMove: (to: number) => void;
  onRemove: () => void;
  onChange: (name: string, change: (old: unknown) => unknown) => void;
}

function ListItem({ f, path, item, index, count, open, tools, onToggle, onMove, onRemove, onChange }: ItemProps) {
  const drag = useDragControls();
  const wrong = Object.keys(tools.errors).some((k) => k.startsWith(`${path}.`));
  const raw = String(item[f.title] ?? "");
  const name = (f.fields.find((x) => x.name === f.title)?.kind === "category" ? tools.categories.find((c) => c.value === raw)?.label : raw) || `নতুন ${f.item}`;
  const pictured = f.fields.find((x) => x.kind === "image" || x.kind === "banner");
  const photo = pictured && (pictured.kind === "banner" ? (item[pictured.name] as Banner).src : (item[pictured.name] as string));
  const tool = "text-muted hover:text-ink hover:bg-surface rounded-lg p-2 transition disabled:pointer-events-none disabled:opacity-25";
  return (
    <Reorder.Item value={item._k} dragListener={false} dragControls={drag} initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.97 }} transition={{ duration: 0.22 }} whileDrag={{ scale: 1.01, boxShadow: "0 12px 32px rgb(22 36 58 / .16)", zIndex: 2 }} className={cn("relative rounded-xl bg-white ring-1 transition-shadow", wrong ? "ring-rose-300" : open ? "ring-cta/30" : "ring-black/10")}>
      <div className="flex items-center gap-1 p-2">
        <span aria-hidden onPointerDown={(e) => drag.start(e)} className="text-muted/60 hover:text-ink cursor-grab touch-none p-1.5 active:cursor-grabbing"><GripVertical className="h-4 w-4" /></span>
        <button type="button" aria-expanded={open || wrong} onClick={onToggle} className="flex min-w-0 flex-1 items-center gap-2 rounded-lg py-1.5 text-left">
          {photo !== undefined && <Thumb src={photo} className="h-9 w-9" />}
          <span className={cn("truncate text-sm font-medium", item.visible === false ? "text-muted line-through" : "text-ink")}>{name}</span>
          <motion.span animate={{ rotate: open || wrong ? 180 : 0 }} className="text-muted ml-auto shrink-0"><ChevronDown className="h-4 w-4" /></motion.span>
        </button>
        <button type="button" aria-label={`${name} ওপরে নিন`} disabled={index === 0} onClick={() => onMove(index - 1)} className={cn(tool, "hidden sm:block")}><ArrowUp className="h-4 w-4" /></button>
        <button type="button" aria-label={`${name} নিচে নিন`} disabled={index === count - 1} onClick={() => onMove(index + 1)} className={cn(tool, "hidden sm:block")}><ArrowDown className="h-4 w-4" /></button>
        <button type="button" aria-label={`${name} মুছুন`} disabled={count <= f.min} onClick={onRemove} className={cn(tool, "hover:bg-rose-50 hover:text-rose-600")}><Trash2 className="h-4 w-4" /></button>
      </div>
      <Fold open={open || wrong}>
        <div className="space-y-4 border-t border-black/5 p-4">
          {f.fields.map((x) => <Field key={x.name} f={x} path={`${path}.${x.name}`} value={item[x.name]} tools={tools} onChange={(change) => onChange(x.name, change)} />)}
        </div>
      </Fold>
    </Reorder.Item>
  );
}
