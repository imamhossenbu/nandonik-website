"use client";

import Link from "next/link";
import { Heart, Search, ShoppingBag, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { useHydrated } from "@/lib/hooks/useHydrated";
import { toBanglaDigits } from "@/lib/utils/format";
import { cartCount, useCartStore } from "@/store/cart";
import { useUiStore } from "@/store/ui";
import { useWishlistStore } from "@/store/wishlist";
import { SearchBar } from "./SearchBar";

function CountBadge({ n }: { n: number }) {
  if (n <= 0) return null;
  return (
    <motion.span
      key={n}
      initial={{ scale: 0.4 }}
      animate={{ scale: 1 }}
      className="bg-cta-gradient text-navy-dark absolute -top-1 -right-1 grid h-5 min-w-5 place-items-center rounded-full px-1 text-[11px] font-bold"
    >
      {toBanglaDigits(n)}
    </motion.span>
  );
}

export function HeaderActions() {
  const hydrated = useHydrated();
  const count = useCartStore((s) => cartCount(s.items));
  const wishCount = useWishlistStore((s) => s.ids.length);
  const openCart = useUiStore((s) => s.openCart);
  const [searchOpen, setSearchOpen] = useState(false);

  const iconBtn = "relative grid h-11 w-11 place-items-center rounded-full text-navy hover:bg-sky/60 transition-colors";

  return (
    <>
      <div className="flex items-center gap-1">
        <button type="button" aria-label="খুঁজুন" className={`${iconBtn} md:hidden`} onClick={() => setSearchOpen((v) => !v)}>
          {searchOpen ? <X className="h-5 w-5" /> : <Search className="h-5 w-5" />}
        </button>
        <Link href="/wishlist" aria-label="উইশলিস্ট" className={`${iconBtn} hidden sm:grid`}>
          <Heart className="h-5 w-5" />
          {hydrated && <CountBadge n={wishCount} />}
        </Link>
        <button type="button" aria-label="কার্ট খুলুন" className={iconBtn} onClick={openCart}>
          <ShoppingBag className="h-5 w-5" />
          {hydrated && <CountBadge n={count} />}
        </button>
      </div>
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="absolute inset-x-0 top-full overflow-hidden border-b border-navy/5 bg-white/95 px-4 pb-3 backdrop-blur md:hidden"
          >
            <SearchBar autoFocus />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
