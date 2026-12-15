"use client";

import { cn } from "@/lib/utils/cn";

function Track({ checked, ...input }: { checked: boolean; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; "aria-label"?: string; disabled?: boolean }) {
  return (
    <span className={cn("relative block h-6 w-11 shrink-0", input.disabled && "opacity-50")}>
      <input type="checkbox" role="switch" checked={checked} {...input} className="peer absolute inset-0 z-[1] h-full w-full cursor-pointer appearance-none rounded-full" />
      <span className={cn("block h-6 w-11 rounded-full transition-colors duration-200 peer-focus-visible:ring-2 peer-focus-visible:ring-cta peer-focus-visible:ring-offset-2", checked ? "bg-cta" : "bg-black/20")} />
      <span className={cn("absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform duration-200", checked && "translate-x-5")} />
    </span>
  );
}

/** A switch with its name written beside it. */
export function Switch({ label, hint, checked, onChange }: { label: string; hint?: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-4 py-2">
      <span>
        <span className="text-ink block text-[15px] font-medium">{label}</span>
        {hint && <span className="text-muted block text-xs">{hint}</span>}
      </span>
      <span className="mt-0.5"><Track checked={checked} onChange={(e) => onChange(e.target.checked)} /></span>
    </label>
  );
}

/** Only the switch, for rows that already say what it is. */
export function Toggle({ label, checked, disabled, onChange }: { label: string; checked: boolean; disabled?: boolean; onChange: (v: boolean) => void }) {
  return <Track aria-label={label} checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />;
}
