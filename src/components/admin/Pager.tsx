import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { linkWith, PER_PAGE, type Params } from "@/lib/admin/search";
import { formatNumber } from "@/lib/utils/format";

const btn = "grid h-9 w-9 place-items-center rounded-lg bg-white ring-1 ring-black/10 hover:ring-black/25";

export function Pager({ path, params, page, total }: { path: string; params: Params; page: number; total: number }) {
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));
  if (pages === 1 && page === 1) return null;
  return (
    <nav aria-label="পৃষ্ঠা" className="text-muted flex items-center justify-between gap-3 border-t border-black/5 px-4 py-3 text-sm sm:px-5">
      <span>মোট {formatNumber(total)}টি · পৃষ্ঠা {formatNumber(page)} / {formatNumber(pages)}</span>
      <span className="flex gap-2">
        {page > 1 && <Link aria-label="আগের পৃষ্ঠা" className={btn} href={linkWith(path, params, { page: page === 2 ? "" : Math.min(page - 1, pages) })}><ChevronLeft className="h-4 w-4" /></Link>}
        {page < pages && <Link aria-label="পরের পৃষ্ঠা" className={btn} href={linkWith(path, params, { page: page + 1 })}><ChevronRight className="h-4 w-4" /></Link>}
      </span>
    </nav>
  );
}
