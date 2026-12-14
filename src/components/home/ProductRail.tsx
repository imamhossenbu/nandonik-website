"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRef } from "react";
import { ProductCard } from "@/components/product/ProductCard";
import type { Product } from "@/types";

/** A horizontal, snap-scrolling row of product cards with prev/next arrows. */
export function ProductRail({ products, label }: { products: Product[]; label: string }) {
  const ref = useRef<HTMLUListElement>(null);
  const scroll = (dir: 1 | -1) => {
    const el = ref.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: "smooth" });
  };
  const arrow =
    "absolute top-[38%] z-10 hidden h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/95 text-ink shadow-soft ring-1 ring-black/5 backdrop-blur transition hover:bg-ink hover:text-white md:grid";

  return (
    <div className="relative">
      <ul
        ref={ref}
        aria-label={label}
        className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-4 px-4 pb-2 [scrollbar-width:none] sm:gap-5 [&::-webkit-scrollbar]:hidden"
      >
        {products.map((p, i) => (
          <li key={p.id} className="w-[46%] shrink-0 snap-start sm:w-[31%] lg:w-[calc(25%-15px)]">
            <ProductCard product={p} priority={i < 4} />
          </li>
        ))}
      </ul>
      <button type="button" aria-label="আগের পণ্য" onClick={() => scroll(-1)} className={`${arrow} -left-4`}>
        <ChevronLeft className="h-5 w-5" />
      </button>
      <button type="button" aria-label="পরের পণ্য" onClick={() => scroll(1)} className={`${arrow} -right-4`}>
        <ChevronRight className="h-5 w-5" />
      </button>
    </div>
  );
}
