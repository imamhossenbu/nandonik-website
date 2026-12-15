"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Search, SearchX, TrendingUp, X } from "lucide-react";
import { useDeferredValue, useEffect, useId, useMemo, useRef, useState } from "react";
import { useShop } from "@/lib/shop-data";
import { getSearchSuggestions, POPULAR_SEARCHES } from "@/lib/api/search";
import { getDisplayPrice } from "@/lib/utils/catalog";
import { cn } from "@/lib/utils/cn";
import { formatNumber, formatPrice } from "@/lib/utils/format";

/** Header/search-page search box with instant Bangla · English · Banglish suggestions. */
export function SearchBar({ className, autoFocus, defaultValue = "" }: { className?: string; autoFocus?: boolean; defaultValue?: string }) {
  const router = useRouter();
  const shop = useShop();
  const catName = (id: string) => shop.categories.find((c) => c.id === id)?.name;
  const [value, setValue] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const rootRef = useRef<HTMLFormElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = useId();

  const query = useDeferredValue(value.trim());
  const result = useMemo(() => (query ? getSearchSuggestions(shop, query) : null), [shop, query]);
  const items = result?.products ?? [];

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  const go = (href: string) => {
    setOpen(false);
    inputRef.current?.blur();
    router.push(href);
  };
  const searchHref = (q: string) => `/search?q=${encodeURIComponent(q)}`;

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActive((a) => Math.min(items.length - 1, a + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(-1, a - 1));
    } else if (e.key === "Escape") {
      setOpen(false);
      setActive(-1);
    } else if (e.key === "Enter") {
      e.preventDefault();
      const picked = active >= 0 ? items[active] : undefined;
      if (picked) go(`/product/${picked.slug}`);
      else if (value.trim()) go(searchHref(value.trim()));
    }
  };

  const showPanel = open && (!!query || POPULAR_SEARCHES.length > 0);
  const activeId = active >= 0 && items[active] ? `${listId}-${active}` : undefined;

  return (
    <form
      ref={rootRef}
      role="search"
      action="/search"
      onSubmit={(e) => {
        e.preventDefault();
        if (value.trim()) go(searchHref(value.trim()));
      }}
      className={cn("relative w-full", className)}
    >
      <Search className={cn("pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 transition-colors", open ? "text-gold" : "text-gray-500")} />
      <input
        ref={inputRef}
        name="q"
        type="search"
        role="combobox"
        aria-label="পণ্য খুঁজুন"
        aria-expanded={showPanel}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={activeId}
        autoComplete="off"
        autoFocus={autoFocus}
        value={value}
        onChange={(e) => {
          setValue(e.target.value);
          setActive(-1);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={onKeyDown}
        placeholder="খুঁজুন… আতর, modhu, umbrella"
        className="focus:border-gold focus:ring-gold/20 h-11 w-full rounded-full border border-navy/10 bg-sky/30 pr-20 pl-10 text-sm text-navy transition placeholder:text-gray-400 focus:bg-white focus:ring-4 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
      />
      <AnimatePresence>
        {value && (
          <motion.button
            type="button"
            aria-label="মুছুন"
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.6 }}
            onClick={() => {
              setValue("");
              inputRef.current?.focus();
            }}
            className="hover:text-navy absolute top-1/2 right-12 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full text-gray-500 hover:bg-navy/5"
          >
            <X className="h-4 w-4" />
          </motion.button>
        )}
      </AnimatePresence>
      <button type="submit" aria-label="খুঁজুন" className="bg-navy hover:bg-navy-dark absolute top-1 right-1 grid h-9 w-9 place-items-center rounded-full text-white transition">
        <Search className="h-4 w-4" />
      </button>

      <AnimatePresence>
        {showPanel && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformOrigin: "top" }}
            className="absolute inset-x-0 top-full z-50 mt-2 overflow-hidden rounded-xl bg-white text-left shadow-pop ring-1 ring-navy/10"
          >
            {!query ? (
              <div className="p-4">
                <p className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold text-gray-600"><TrendingUp className="h-3.5 w-3.5" /> জনপ্রিয় খোঁজ</p>
                <div className="flex flex-wrap gap-2">
                  {POPULAR_SEARCHES.map((s) => (
                    <button key={s} type="button" onClick={() => setValue(s)} className="text-navy rounded-full bg-cream px-3 py-1.5 text-sm ring-1 ring-gold/20 transition hover:bg-gold-light">
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <>
                {result && result.categories.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2 border-b border-navy/8 px-4 py-3">
                    <span className="text-xs text-gray-600">ক্যাটাগরি:</span>
                    {result.categories.map((c) => (
                      <Link key={c.id} href={`/category/${c.slug}`} onClick={() => setOpen(false)} className="text-navy bg-sky/50 hover:bg-sky rounded-full px-3 py-1 text-sm font-medium transition">
                        {c.name}
                      </Link>
                    ))}
                  </div>
                )}
                <ul id={listId} role="listbox" aria-label="প্রস্তাবিত পণ্য" className="max-h-[22rem] overflow-y-auto p-1.5 [scrollbar-width:thin]">
                  {items.map((p, i) => {
                    const { price, compareAtPrice } = getDisplayPrice(p);
                    return (
                      <motion.li
                        key={p.id}
                        id={`${listId}-${i}`}
                        role="option"
                        aria-selected={i === active}
                        initial={{ opacity: 0, x: -6 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.03, duration: 0.2 }}
                        onPointerMove={() => setActive(i)}
                        onClick={() => go(`/product/${p.slug}`)}
                        className={cn("flex cursor-pointer items-center gap-3 rounded-xl p-2 transition-colors", i === active ? "bg-cream" : "hover:bg-cream/60")}
                      >
                        <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-sky/40">
                          <Image src={p.images[0]} alt="" fill sizes="48px" className="object-cover" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-navy truncate text-sm font-semibold">{p.name}</p>
                          <p className="text-xs text-gray-600">{catName(p.categoryId)}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-navy text-sm font-bold">{formatPrice(price)}</p>
                          {compareAtPrice && <p className="text-xs text-gray-500 line-through">{formatPrice(compareAtPrice)}</p>}
                        </div>
                      </motion.li>
                    );
                  })}
                </ul>
                {items.length === 0 ? (
                  <div className="flex flex-col items-center gap-1.5 px-4 pt-2 pb-6 text-center">
                    <SearchX className="h-7 w-7 text-gray-300" />
                    <p className="text-navy text-sm font-semibold">“{query}” — কিছু পাওয়া যায়নি</p>
                    <p className="text-xs text-gray-600">অন্য বানানে লিখে দেখুন, যেমন: atar, modhu, chata</p>
                  </div>
                ) : (
                  <Link
                    href={searchHref(query)}
                    onClick={() => setOpen(false)}
                    className="text-navy hover:bg-cream flex items-center justify-between border-t border-navy/8 px-4 py-3 text-sm font-semibold transition"
                  >
                    সব ফলাফল দেখুন ({formatNumber(result?.total ?? 0)}টি)
                    <ArrowRight className="text-gold h-4 w-4" />
                  </Link>
                )}
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </form>
  );
}
