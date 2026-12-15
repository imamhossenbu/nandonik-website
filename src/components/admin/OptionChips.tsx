"use client";

import { ArrowLeft, Plus, X } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/Button";
import { ColorPicker } from "@/components/ui/ColorPicker";
import { inputClass } from "@/components/ui/FormField";
import { hexFor } from "@/lib/utils/colors";

export interface OptionItem {
  name: string;
  hex: string | null;
}

interface Props {
  kind: "size" | "color";
  items: OptionItem[];
  /** Every name in use, when `items` shows only some of them. */
  names?: string[];
  /** Colours already known by name, for a name that is typed. */
  known?: OptionItem[];
  onAdd: (items: OptionItem[]) => void;
  onRename: (from: string, to: string) => void;
  onRecolor: (name: string, hex: string) => void;
  onRemove: (name: string) => void;
  /** One place earlier. */
  onMove: (name: string) => void;
}

/** Chosen sizes or colours: rename by typing in one, and add several at once with commas. */
export function OptionChips({ kind, items, names = items.map((i) => i.name), known, onAdd, onRename, onRecolor, onRemove, onMove }: Props) {
  const [text, setText] = useState("");
  const word = kind === "color" ? "রং" : "সাইজ";
  const add = () => {
    const names = text.split(/[,،\n]/).map((s) => s.trim()).filter(Boolean);
    if (!names.length) return;
    if (names.some((n) => n.length > 30)) return void toast.error("নাম 30 অক্ষরের মধ্যে রাখুন");
    onAdd(names.map((name) => ({ name, hex: kind === "color" ? hexFor(name, known) : null })));
    setText("");
  };
  return (
    <div className="space-y-3">
      {items.length > 0 && (
        <ul aria-label={`বাছাই করা ${word}`} className="flex flex-wrap gap-2">
          {items.map((item, i) => (
            <li key={item.name} className="animate-pop border-navy/15 focus-within:border-gold flex h-11 items-center gap-1 rounded-xl border bg-white pr-1 pl-2">
              {kind === "color" && <ColorPicker small label={`${item.name}: রং বদলান`} value={item.hex ?? "#9ca3af"} onChange={(hex) => onRecolor(item.name, hex)} />}
              <NameBox word={word} name={item.name} taken={(n) => names.some((x) => x !== item.name && x.toLowerCase() === n.toLowerCase())} onRename={(to) => onRename(item.name, to)} />
              {i > 0 && <button type="button" aria-label={`${item.name} আগে নিন`} title="আগে নিন" onClick={() => onMove(item.name)} className="text-muted hover:text-ink rounded-lg p-1.5"><ArrowLeft className="h-3.5 w-3.5" /></button>}
              <button type="button" aria-label={`${item.name} বাদ দিন`} title="বাদ দিন" onClick={() => onRemove(item.name)} className="text-muted rounded-lg p-1.5 hover:text-rose-600"><X className="h-4 w-4" /></button>
            </li>
          ))}
        </ul>
      )}
      <div className="flex max-w-md gap-2">
        <input
          aria-label={`নতুন ${word}`}
          value={text}
          placeholder={kind === "color" ? "নতুন রং, যেমন: মেরুন, আকাশি" : "নতুন সাইজ, যেমন: S, M, L"}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.nativeEvent.isComposing) { e.preventDefault(); add(); } }}
          className={inputClass(false)}
        />
        <Button type="button" variant="outline" disabled={!text.trim()} onClick={add} className="shrink-0"><Plus className="h-4 w-4" /> যোগ</Button>
      </div>
    </div>
  );
}

/** The new name counts when the box is left, so a half-typed name never mixes two options. */
function NameBox({ word, name, taken, onRename }: { word: string; name: string; taken: (name: string) => boolean; onRename: (to: string) => void }) {
  const [text, setText] = useState(name);
  const finish = () => {
    const to = text.trim();
    if (to === name) return setText(name);
    if (!to || to.includes(",") || taken(to)) {
      if (to) toast.error(taken(to) ? `“${to}” আগে আছে` : "নামে কমা দেওয়া যাবে না");
      return setText(name);
    }
    onRename(to);
  };
  return (
    <input
      aria-label={`${word}: ${name}`}
      value={text}
      maxLength={30}
      onChange={(e) => setText(e.target.value)}
      onBlur={finish}
      onKeyDown={(e) => { if (e.key === "Enter" && !e.nativeEvent.isComposing) { e.preventDefault(); e.currentTarget.blur(); } }}
      style={{ width: `${Math.max(2, text.length) + 2}ch` }}
      className="text-ink max-w-40 min-w-0 bg-transparent px-1 text-sm font-medium outline-none"
    />
  );
}
