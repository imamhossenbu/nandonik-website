"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useId, useState } from "react";
import { getDisplayPrice } from "@/lib/utils/catalog";
import { cn } from "@/lib/utils/cn";
import { formatPrice } from "@/lib/utils/format";
import type { Category, Product } from "@/types";

/** One line about each collection, shown beside its photo. */
const TAGLINES: Record<string, string> = {
  attar: "অ্যালকোহলমুক্ত, দীর্ঘস্থায়ী সুবাস — প্রতিদিনের জন্য, বিশেষ দিনের জন্য।",
  honey: "সুন্দরবন আর দেশের ফুলের খাঁটি মধু, কাচের বয়ামে যত্নে প্যাক করা।",
  umbrella: "রোদ আর বৃষ্টি — দুটোতেই নির্ভর করার মতো মজবুত, হালকা ছাতা।",
  "mini-fan": "রিচার্জেবল, হাতে-পকেটে নেওয়ার মতো হালকা — গরমে সঙ্গী।",
};

/** Lifestyle photo per collection, different from the category tile so the page doesn't repeat itself. */
const PHOTOS: Record<string, string> = {
  attar: "/stock/spot-attar.webp",
  honey: "/stock/spot-honey.webp",
  umbrella: "/stock/spot-umbrella.webp",
  "mini-fan": "/stock/spot-fan.webp",
};

/** Editorial collection switcher: big photo + story on one side, a few products on the other. */
export function CollectionSpotlight({ categories, products }: { categories: Category[]; products: Product[] }) {
  const id = useId();
  const [index, setIndex] = useState(0);
  const cat = categories[index];
  const items = products.filter((p) => p.categoryId === cat.id).slice(0, 4);

  return (
    <section>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-latin text-gold text-sm font-semibold tracking-widest">COLLECTIONS</p>
          <h2 className="text-ink mt-1 text-[28px] leading-tight font-semibold tracking-tight sm:text-[40px]">কালেকশন স্পটলাইট</h2>
        </div>
        <div role="tablist" aria-label="কালেকশন" className="bg-surface flex gap-1 self-start overflow-x-auto rounded-full p-1 [scrollbar-width:none] sm:self-auto">
          {categories.map((c, i) => (
            <button
              key={c.id}
              id={`${id}-tab-${i}`}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-controls={`${id}-panel`}
              onClick={() => setIndex(i)}
              className={cn(
                "relative shrink-0 rounded-full px-4 py-2 text-[15px] font-medium whitespace-nowrap transition-colors",
                i === index ? "text-white" : "text-ink hover:bg-white",
              )}
            >
              {i === index && <motion.span layoutId={`${id}-pill`} className="bg-ink absolute inset-0 rounded-full" transition={{ type: "spring", stiffness: 400, damping: 34 }} />}
              <span className="relative">{c.name}</span>
            </button>
          ))}
        </div>
      </div>

      <div id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-tab-${index}`} className="mt-6">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={cat.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="grid gap-4 lg:grid-cols-[1.1fr_1fr] lg:gap-6"
          >
            <Link href={`/category/${cat.slug}`} className="group relative block aspect-[4/3] overflow-hidden rounded-2xl lg:aspect-auto lg:min-h-[480px]">
              <Image src={PHOTOS[cat.slug] ?? cat.image} alt={cat.name} fill sizes="(min-width: 1024px) 55vw, 100vw" className="object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 text-white sm:p-8">
                <p className="text-3xl font-semibold tracking-tight sm:text-5xl">{cat.name}</p>
                <p className="mt-2 max-w-md text-[15px] text-white/85 sm:text-lg">{TAGLINES[cat.slug]}</p>
                <span className="mt-4 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-[15px] font-medium text-ink transition group-hover:gap-3">
                  সব {cat.name} দেখুন <ArrowRight className="h-4 w-4" />
                </span>
              </div>
            </Link>
            <ul className="grid grid-cols-2 gap-3 sm:gap-4">
              {items.map((p) => {
                const { price, compareAtPrice } = getDisplayPrice(p);
                return (
                  <li key={p.id}>
                    <Link href={`/product/${p.slug}`} className="group bg-surface block h-full overflow-hidden rounded-xl">
                      <div className="relative aspect-square overflow-hidden">
                        <Image src={p.images[0]} alt="" fill sizes="(min-width: 1024px) 22vw, 50vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
                      </div>
                      <div className="p-3 sm:p-4">
                        <p className="text-ink line-clamp-1 text-[15px] font-semibold">{p.name}</p>
                        <p className="mt-1 flex items-baseline gap-2">
                          <span className="text-ink font-bold">{formatPrice(price)}</span>
                          {compareAtPrice && compareAtPrice > price && <span className="text-sm text-gray-500 line-through">{formatPrice(compareAtPrice)}</span>}
                        </p>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
