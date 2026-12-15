"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { useId, useState } from "react";
import { PILL } from "@/components/ui/Segmented";
import { cn } from "@/lib/utils/cn";
import { formatNumber } from "@/lib/utils/format";

export function Tabs({ label, tabs }: { label: string; tabs: { href: string; text: string; count?: number; active: boolean }[] }) {
  const id = useId();
  const real = tabs.find((t) => t.active)?.text;
  // The pill moves on the tap; the list follows when it has loaded.
  const [tap, setTap] = useState<{ to: string; from?: string } | null>(null);
  const current = tap && tap.from === real ? tap.to : real;
  return (
    <nav aria-label={label} className="no-scrollbar -mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
      <div className="flex w-max gap-1 rounded-2xl bg-white p-1 ring-1 ring-black/5">
        {tabs.map((t) => {
          const on = t.text === current;
          return (
            <Link key={t.text} href={t.href} scroll={false} onClick={(e) => { if (!e.metaKey && !e.ctrlKey) setTap({ to: t.text, from: real }); }} aria-current={on ? "true" : undefined} className={cn("relative isolate rounded-xl px-4 py-2 text-sm whitespace-nowrap transition-colors duration-200", on ? "font-semibold text-white" : "text-muted hover:text-ink")}>
              {on && <motion.span layoutId={id} transition={PILL} className="bg-cta absolute inset-0 -z-10 rounded-xl shadow-sm" />}
              {t.text}{t.count !== undefined && <span className={cn("ml-1.5 text-xs", on ? "text-white/75" : "text-muted")}>{formatNumber(t.count)}</span>}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
