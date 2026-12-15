"use client";

import { AnimatePresence, motion } from "framer-motion";
import { SlidersHorizontal, X } from "lucide-react";
import { useCallback, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useDialogFocus } from "@/lib/hooks/useDialogFocus";
import type { Facets, ProductQuery } from "@/lib/utils/catalog";
import { formatNumber } from "@/lib/utils/format";
import type { Category } from "@/types";
import { ShopFilters } from "./ShopFilters";

interface Props {
  basePath: string;
  categories: Category[];
  facets: Facets;
  current: ProductQuery;
  lockCategory?: boolean;
  resultCount?: number;
}

function activeCount(q: ProductQuery) {
  return [q.category, q.minPrice ?? q.maxPrice, q.inStock, q.onSale].filter((v) => v !== undefined && v !== false).length + (q.options?.length ?? 0);
}

export function MobileFilterSheet({ resultCount, ...props }: Props) {
  const [open, setOpen] = useState(false);
  // There is no body to draw into on the server; nothing is needed there before the first tap.
  const [mounted, setMounted] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDialogFocus(open, panel, close);
  const n = activeCount(props.current);

  return (
    <>
      <button
        type="button"
        onClick={() => { setMounted(true); setOpen(true); }}
        className="text-navy inline-flex h-10 items-center gap-2 rounded-full border border-navy/15 bg-white px-4 text-sm font-medium lg:hidden"
      >
        <SlidersHorizontal className="h-4 w-4" /> ফিল্টার
        {n > 0 && <span className="bg-navy grid h-5 min-w-5 place-items-center rounded-full px-1 text-xs font-bold text-white">{formatNumber(n)}</span>}
      </button>
      {mounted && createPortal(<AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div className="absolute inset-0 bg-navy-dark/40" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={close} />
            <motion.div
              ref={panel}
              tabIndex={-1}
              role="dialog"
              aria-modal="true"
              aria-label="ফিল্টার"
              className="absolute inset-x-0 bottom-0 flex max-h-[88vh] flex-col rounded-t-3xl bg-white"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
            >
              <div className="flex items-center justify-between px-5 pt-3">
                <div className="mx-auto h-1.5 w-12 rounded-full bg-gray-200" />
              </div>
              <div className="flex-1 overflow-y-auto px-5 pt-2 pb-4">
                <ShopFilters
                  key={JSON.stringify(props.current)}
                  {...props}
                  headerAction={
                    <button type="button" aria-label="বন্ধ করুন" onClick={close} className="text-navy -mr-2 grid h-9 w-9 place-items-center rounded-full hover:bg-sky/60">
                      <X className="h-5 w-5" />
                    </button>
                  }
                />
              </div>
              <div className="border-t border-navy/10 px-5 py-3">
                <button type="button" onClick={close} className="bg-navy w-full rounded-full py-3 font-semibold text-white">
                  {resultCount !== undefined ? `${formatNumber(resultCount)}টি পণ্য দেখুন` : "ফলাফল দেখুন"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>, document.body)}
    </>
  );
}
