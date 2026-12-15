import Link from "next/link";
import { cn } from "@/lib/utils/cn";
import { formatNumber } from "@/lib/utils/format";

export function Tabs({ label, tabs }: { label: string; tabs: { href: string; text: string; count?: number; active: boolean }[] }) {
  return (
    <nav aria-label={label} className="-mx-4 flex gap-1.5 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:px-0">
      {tabs.map((t) => (
        <Link key={t.text} href={t.href} aria-current={t.active ? "true" : undefined} className={cn("shrink-0 rounded-full px-4 py-2 text-sm transition-colors", t.active ? "bg-cta font-semibold text-white" : "text-muted hover:text-ink bg-white ring-1 ring-black/5")}>
          {t.text}{t.count !== undefined && <span className={cn("ml-1.5 text-xs", t.active ? "text-white/75" : "text-muted")}>{formatNumber(t.count)}</span>}
        </Link>
      ))}
    </nav>
  );
}
