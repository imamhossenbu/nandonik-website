import Link from "next/link";
import { linkWith, PER_PAGE, type Params } from "@/lib/admin/search";
import { formatNumber } from "@/lib/utils/format";
import { PagerLinks } from "./PagerLinks";

/** How much there is, and which part of it is on the screen. */
export function Pager({ path, params, page, total }: { path: string; params: Params; page: number; total: number }) {
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));
  if (total === 0) return null;
  const first = (page - 1) * PER_PAGE + 1;
  return (
    <div className="text-muted flex flex-col items-center justify-between gap-3 border-t border-black/5 px-4 py-3 text-sm sm:flex-row sm:px-5">
      {page > pages
        ? <Link href={linkWith(path, params, { page: "" })} className="text-cta hover:underline">প্রথম পৃষ্ঠায় যান</Link>
        : <span>মোট {formatNumber(total)}টির মধ্যে {formatNumber(first)}–{formatNumber(Math.min(total, page * PER_PAGE))} দেখাচ্ছে</span>}
      <PagerLinks path={path} params={params} page={Math.min(page, pages)} pages={pages} />
    </div>
  );
}
