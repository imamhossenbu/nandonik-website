"use client";

import { AnimatePresence, motion } from "framer-motion";
import { SlidersHorizontal, X } from "lucide-react";
import { useCallback, useRef, useState } from "react";
import { useDialogFocus } from "@/lib/hooks/useDialogFocus";
import type { ProductQuery } from "@/lib/utils/catalog";
import type { Category } from "@/types";
import { ShopFilters } from "./ShopFilters";

interface Props {
  basePath: string;
  categories: Category[];
  current: ProductQuery;
  lockCategory?: boolean;
}

export function MobileFilterSheet(props: Props) {
  const [open, setOpen] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDialogFocus(open, panel, close);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="text-navy inline-flex h-10 items-center gap-2 rounded-full border border-navy/15 bg-white px-4 text-sm font-medium lg:hidden"
      >
        <SlidersHorizontal className="h-4 w-4" /> ফিল্টার
      </button>
      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div className="absolute inset-0 bg-navy-dark/40" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={close} />
            <motion.div
              ref={panel}
              tabIndex={-1}
              role="dialog"
              aria-modal="true"
              aria-label="ফিল্টার"
              className="pb-safe absolute inset-x-0 bottom-0 max-h-[85vh] overflow-y-auto rounded-t-3xl bg-white px-5 pt-3 pb-6"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
            >
              <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-gray-200" />
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-navy text-lg font-semibold">ফিল্টার</h2>
                <button type="button" aria-label="বন্ধ করুন" onClick={close} className="text-navy grid h-9 w-9 place-items-center rounded-full hover:bg-sky/60">
                  <X className="h-5 w-5" />
                </button>
              </div>
              <ShopFilters {...props} onApplied={close} />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
