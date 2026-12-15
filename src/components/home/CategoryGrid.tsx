import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Bone } from "@/components/ui/Bone";
import { getCategories } from "@/lib/api/categories";
import { getProducts } from "@/lib/api/products";
import { getDisplayPrice } from "@/lib/utils/catalog";
import { cn } from "@/lib/utils/cn";
import { formatNumber, formatPrice } from "@/lib/utils/format";
import type { Product } from "@/types";

export interface CategoryStat {
  count: number;
  /** Lowest display price in the category. */
  from: number;
}

/** Product count and starting price per category id. */
export function categoryStats(products: Product[]): Map<string, CategoryStat> {
  const stats = new Map<string, CategoryStat>();
  for (const p of products) {
    const price = getDisplayPrice(p).price;
    const s = stats.get(p.categoryId);
    stats.set(p.categoryId, s ? { count: s.count + 1, from: Math.min(s.from, price) } : { count: 1, from: price });
  }
  return stats;
}

/* Bento: the first tile is big (2×2 on desktop), the rest fill around it. */
const TILE = [
  "col-span-2 aspect-[16/10] lg:row-span-2 lg:aspect-auto",
  "col-span-1 aspect-square lg:col-span-2 lg:aspect-auto",
  "col-span-1 aspect-square lg:aspect-auto",
  "col-span-2 aspect-[16/9] lg:col-span-1 lg:aspect-auto",
];
const EXTRA_TILE = "col-span-1 aspect-square lg:aspect-auto";
const gridCls = "grid grid-cols-2 gap-3 sm:gap-4 lg:auto-rows-[272px] lg:grid-cols-4";

export async function CategoryGrid() {
  const [categories, products] = await Promise.all([getCategories(), getProducts()]);
  const stats = categoryStats(products);
  return (
    <div className={gridCls}>
      {categories.map((c, i) => {
        const s = stats.get(c.id);
        const big = i === 0;
        return (
          <Link
            key={c.id}
            href={`/category/${c.slug}`}
            className={cn("group bg-surface relative overflow-hidden rounded-xl", TILE[i] ?? EXTRA_TILE)}
          >
            <Image
              src={c.image}
              alt={c.name}
              fill
              sizes={big ? "(min-width: 1024px) 50vw, 100vw" : "(min-width: 1024px) 25vw, 50vw"}
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 text-white sm:p-5">
              <div className="min-w-0">
                <p className={cn("font-semibold tracking-tight", big ? "text-2xl sm:text-4xl" : "text-lg sm:text-2xl")}>{c.name}</p>
                {s && (
                  <p className="mt-0.5 text-xs whitespace-nowrap text-white/85 sm:text-sm">
                    <span className={big ? undefined : "hidden sm:inline"}>{formatNumber(s.count)}টি পণ্য · </span>শুরু {formatPrice(s.from)}
                  </p>
                )}
              </div>
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/20 backdrop-blur transition group-hover:bg-white group-hover:text-ink">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </div>
          </Link>
        );
      })}
    </div>
  );
}

export function CategoryGridSkeleton() {
  return (
    <div className={gridCls} aria-hidden>
      {TILE.map((cls, i) => (
        <div key={i} className={cn("relative overflow-hidden rounded-xl", cls)}><Bone className="absolute inset-0 h-full" /><div className="absolute bottom-5 left-5 space-y-2"><span className="block h-5 w-20 rounded-md bg-white/70" /><span className="block h-3 w-32 rounded-md bg-white/60" /></div></div>
      ))}
    </div>
  );
}
