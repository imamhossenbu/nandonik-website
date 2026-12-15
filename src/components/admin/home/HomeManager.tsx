"use client";

import { Reorder, useDragControls } from "framer-motion";
import { ArrowDown, ArrowUp, GripVertical, Pencil } from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";
import { saveLayout } from "@/lib/admin/actions/content";
import { SECTIONS, type SectionKey } from "@/lib/content/fields";
import { useAction } from "@/lib/hooks/useAction";
import { cn } from "@/lib/utils/cn";
import { panel } from "../AdminPage";
import { Toggle } from "../Switch";

interface Place {
  key: string;
  visible: boolean;
}

/** The sections of the home page in their order. Every change is saved at once. */
export function HomeManager({ order }: { order: Place[] }) {
  const { run } = useAction();
  const [list, setList] = useState(order);
  const now = useRef(order);
  const saved = useRef(order);
  const set = (next: Place[]) => {
    now.current = next;
    setList(next);
  };
  const save = async () => {
    const next = now.current;
    if (next.map((s) => `${s.key}${s.visible}`).join() === saved.current.map((s) => `${s.key}${s.visible}`).join()) return;
    const before = saved.current;
    saved.current = next;
    const r = await run(() => saveLayout(next), "সেভ হয়েছে");
    if (!r.ok && now.current === next) {
      saved.current = before;
      set(before);
    }
  };
  const swap = (i: number, j: number) => {
    const next = [...now.current];
    [next[i], next[j]] = [next[j], next[i]];
    set(next);
    save();
  };
  return (
    <Reorder.Group axis="y" as="ol" aria-label="হোম পেজের অংশ" values={list.map((s) => s.key)} onReorder={(keys: string[]) => set(keys.map((k) => now.current.find((s) => s.key === k)!))} className={cn(panel, "divide-y divide-black/5")}>
      {list.map((s, i) => (
        <Row key={s.key} place={s} first={i === 0} last={i === list.length - 1} onMove={(step) => swap(i, i + step)} onDrop={save} onVisible={(visible) => { set(now.current.map((x) => (x.key === s.key ? { ...x, visible } : x))); save(); }} />
      ))}
    </Reorder.Group>
  );
}

function Row({ place, first, last, onMove, onDrop, onVisible }: { place: Place; first: boolean; last: boolean; onMove: (step: 1 | -1) => void; onDrop: () => void; onVisible: (v: boolean) => void }) {
  const drag = useDragControls();
  const { name, about } = SECTIONS[place.key as SectionKey];
  const tool = "text-muted hover:text-ink hover:bg-surface hidden rounded-lg p-2 transition disabled:opacity-25 sm:block";
  return (
    <Reorder.Item value={place.key} dragListener={false} dragControls={drag} onDragEnd={onDrop} whileDrag={{ scale: 1.015, boxShadow: "0 12px 32px rgb(22 36 58 / .16)", zIndex: 2 }} className="relative flex items-center gap-2 bg-white p-3 first:rounded-t-2xl last:rounded-b-2xl sm:gap-3 sm:px-4">
      <span aria-hidden onPointerDown={(e) => drag.start(e)} className="text-muted/60 hover:text-ink cursor-grab touch-none p-1.5 transition active:cursor-grabbing"><GripVertical className="h-5 w-5" /></span>
      <Link href={`/admin/home/${place.key}`} className={cn("group min-w-0 flex-1 transition-opacity", !place.visible && "opacity-50")}>
        <span className="text-ink group-hover:text-cta block truncate font-semibold transition-colors">{name}</span>
        <span className="text-muted block truncate text-xs">{about}</span>
      </Link>
      <button type="button" aria-label={`${name} ওপরে নিন`} disabled={first} onClick={() => onMove(-1)} className={tool}><ArrowUp className="h-4 w-4" /></button>
      <button type="button" aria-label={`${name} নিচে নিন`} disabled={last} onClick={() => onMove(1)} className={tool}><ArrowDown className="h-4 w-4" /></button>
      <Toggle label={`${name} দেখান`} checked={place.visible} onChange={onVisible} />
      <Link href={`/admin/home/${place.key}`} aria-label={`${name} বদলান`} className="text-cta ring-cta/25 hover:bg-cta flex items-center gap-1.5 rounded-lg p-2 text-sm font-medium ring-1 transition hover:text-white sm:px-3 sm:py-1.5"><Pencil className="h-4 w-4" /><span className="hidden sm:inline">বদলান</span></Link>
    </Reorder.Item>
  );
}
