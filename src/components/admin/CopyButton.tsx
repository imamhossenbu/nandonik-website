"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { cn } from "@/lib/utils/cn";

async function copy(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Plain-http addresses, such as the shop opened over Wi-Fi, have no clipboard.
    const box = Object.assign(document.createElement("textarea"), { value: text });
    box.style.cssText = "position:fixed;opacity:0";
    document.body.append(box);
    box.select();
    const ok = document.execCommand("copy");
    box.remove();
    return ok;
  }
}

/** Copies a text. With children it is a full button, otherwise an icon. */
export function CopyButton({ text, label, className, children }: { text: string; label: string; className?: string; children?: React.ReactNode }) {
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (!done) return;
    const t = setTimeout(() => setDone(false), 1800);
    return () => clearTimeout(t);
  }, [done]);
  const Icon = done ? Check : Copy;
  return (
    <button type="button" aria-label={children ? undefined : label} onClick={async () => ((await copy(text)) ? setDone(true) : toast.error("কপি হয়নি"))} className={cn(children ? "flex items-center gap-1.5" : "text-muted hover:text-ink hover:bg-surface rounded-lg p-2", "transition", className)}>
      <Icon key={String(done)} className={cn("animate-pop h-4 w-4", done && "text-emerald-600")} />
      {children && (done ? "কপি হয়েছে" : children)}
      <span aria-live="polite" className="sr-only">{done && !children && "কপি হয়েছে"}</span>
    </button>
  );
}
