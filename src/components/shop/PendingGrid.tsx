"use client";

import { cn } from "@/lib/utils/cn";
import { useUiStore } from "@/store/ui";

/** Dims results and shows a progress bar while a filter navigation is loading. */
export function PendingGrid({ children }: { children: React.ReactNode }) {
  const pending = useUiStore((s) => s.shopPending);
  return (
    <div aria-busy={pending} className="relative">
      <div className={cn("pointer-events-none absolute inset-x-0 -top-3 h-0.5 overflow-hidden rounded-full", !pending && "invisible")}>
        <div className="bg-gold h-full w-1/3 animate-[shop-progress_1s_ease-in-out_infinite]" />
      </div>
      <div className={cn("transition-opacity duration-200", pending && "opacity-50")}>{children}</div>
    </div>
  );
}
