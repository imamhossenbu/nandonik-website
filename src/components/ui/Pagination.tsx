"use client";

import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { formatNumber } from "@/lib/utils/format";

/** First, last and the pages around the current one; null stands for a gap. */
export function pageNumbers(page: number, pages: number): (number | null)[] {
  const show = [...new Set([1, page - 1, page, page + 1, pages])].filter((n) => n >= 1 && n <= pages).sort((a, b) => a - b);
  // A gap of a single page is that page.
  return show.flatMap((n, i) => { const d = i ? n - show[i - 1] : 1; return d === 1 ? [n] : d === 2 ? [n - 1, n] : [null, n]; });
}

interface Props {
  page: number;
  pages: number;
  /** A link for each page, or `onPage` for a list that lives only in the browser. */
  href?: (page: number) => string;
  onPage?: (page: number) => void;
  className?: string;
}

const base = "grid h-9 min-w-9 place-items-center rounded-xl px-1.5 sm:h-10 sm:min-w-10 sm:px-2 text-sm font-medium tabular-nums transition active:scale-95";

export function Pagination({ page, pages, href, onPage, className }: Props) {
  if (pages <= 1) return null;
  const item = (n: number, label: string, content: React.ReactNode, cls: string, current = false) =>
    href
      ? <Link href={href(n)} aria-label={label} aria-current={current ? "page" : undefined} className={cn(base, cls)}>{content}</Link>
      : <button type="button" aria-label={label} aria-current={current ? "page" : undefined} onClick={() => onPage?.(n)} className={cn(base, cls)}>{content}</button>;
  const plain = "text-ink bg-white ring-1 ring-black/10 hover:ring-black/30";
  const arrow = (n: number, label: string, icon: React.ReactNode) => (n < 1 || n > pages ? <span aria-hidden className={cn(base, "text-muted opacity-35 ring-1 ring-black/10")}>{icon}</span> : item(n, label, icon, plain));
  return (
    <nav aria-label="পৃষ্ঠা" className={className}>
      <ul className="flex flex-wrap items-center justify-center gap-1 sm:gap-1.5">
        <li>{arrow(page - 1, "আগের পৃষ্ঠা", <ChevronLeft className="h-4 w-4" />)}</li>
        {pageNumbers(page, pages).map((n, i) => <li key={n ?? `gap-${i}`}>{n === null ? <span className="text-muted px-1">…</span> : item(n, `পৃষ্ঠা ${formatNumber(n)}`, formatNumber(n), n === page ? "bg-navy text-white" : plain, n === page)}</li>)}
        <li>{arrow(page + 1, "পরের পৃষ্ঠা", <ChevronRight className="h-4 w-4" />)}</li>
      </ul>
    </nav>
  );
}
