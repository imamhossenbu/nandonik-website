"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useShop } from "@/lib/shop-data";
import { getDisplayPrice, getMaxDiscount, getTotalStock } from "@/lib/utils/catalog";
import { formatNumber, formatPrice } from "@/lib/utils/format";
import type { Product } from "@/types";
import { OfferCountdown } from "./OfferCountdown";
import { ProductRail } from "./ProductRail";

const ends = (p: Product) => (p.offer ? Date.parse(p.offer.endsAt) : Number.MAX_SAFE_INTEGER);

/** Discounted products in stock: timed offers first (soonest to end), then by discount. */
export function offerDeals(products: Product[]): Product[] {
  return products
    .filter((p) => getMaxDiscount(p) > 0 && getTotalStock(p) > 0)
    .sort((a, b) => ends(a) - ends(b) || getMaxDiscount(b) - getMaxDiscount(a));
}

/** The real "special offer": the owner's banner, the biggest deal, then the rest of the discounted products. */
export function OfferSection({ products }: { products: Product[] }) {
  const { categories } = useShop();
  const deals = offerDeals(products);
  if (deals.length === 0) return null;
  const [top, ...rest] = deals;
  const { price, compareAtPrice } = getDisplayPrice(top);
  const off = getMaxDiscount(top);
  const category = categories.find((c) => c.id === top.categoryId);

  return (
    <section>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4 sm:mb-7">
        <div>
          <p className="font-latin text-sm font-semibold tracking-widest text-[#bf4800]">SPECIAL OFFER</p>
          <h2 className="text-ink mt-1 text-[28px] leading-tight font-semibold tracking-tight sm:text-[40px]">স্পেশাল অফার</h2>
          <p className="text-muted mt-1 text-base sm:text-lg">সবচেয়ে বেশি ছাড়ের পণ্যগুলো এক জায়গায়</p>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.35fr_1fr] lg:gap-6">
        <Link href="/shop?sort=discount" className="group bg-surface relative block overflow-hidden rounded-2xl">
          <Image
            src="/hero/promo-all-v1.webp"
            alt="স্পেশাল অফার — নিত্যপ্রয়োজনীয় সব পণ্য একসাথে। দেশজুড়ে ক্যাশ অন ডেলিভারি ও সেরা মানের নিশ্চয়তা। এখনই অর্ডার করুন"
            width={2400}
            height={1350}
            sizes="(min-width: 1024px) 58vw, 100vw"
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.02]"
          />
        </Link>

        <article data-testid="top-deal" className="bg-surface relative flex overflow-hidden rounded-2xl">
          <Link href={`/product/${top.slug}`} className="relative w-[44%] shrink-0 overflow-hidden">
            <Image src={top.images[0]} alt={top.name} fill sizes="(min-width: 1024px) 18vw, 45vw" className="object-cover transition-transform duration-700 hover:scale-105" />
            <span className="absolute top-3 left-3 rounded-full bg-[#bf4800] px-3 py-1 text-sm font-bold text-white">-{formatNumber(off)}%</span>
          </Link>
          <div className="flex min-w-0 flex-1 flex-col p-5 sm:p-6">
            <p className="text-xs font-semibold tracking-wide text-[#bf4800]">{top.offer ? "সীমিত সময়ের অফার" : "সবচেয়ে বেশি ছাড়"}</p>
            {category && <p className="text-muted mt-2 text-sm">{category.name}</p>}
            <Link href={`/product/${top.slug}`} className="text-ink mt-0.5 line-clamp-2 text-xl leading-snug font-semibold hover:underline sm:text-2xl">
              {top.name}
            </Link>
            <p className="mt-3 flex flex-wrap items-baseline gap-2">
              <span className="text-ink text-2xl font-bold">
                {top.variants.length > 1 && <span className="text-muted mr-1 text-sm font-medium">শুরু</span>}
                {formatPrice(price)}
              </span>
              {compareAtPrice && compareAtPrice > price && <span className="text-gray-500 line-through">{formatPrice(compareAtPrice)}</span>}
            </p>
            {compareAtPrice && compareAtPrice > price && (
              <p className="mt-1 text-sm font-medium text-emerald-700">{formatPrice(compareAtPrice - price)} সাশ্রয়</p>
            )}
            {top.offer?.countdown && <div className="my-4"><OfferCountdown endsAt={top.offer.endsAt} /></div>}
            <Link
              href={`/product/${top.slug}`}
              className="bg-ink mt-auto inline-flex items-center justify-center gap-2 self-start rounded-full px-5 py-2.5 text-[15px] font-medium text-white transition hover:bg-black hover:gap-3"
            >
              এখনই কিনুন <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </article>
      </div>

      {rest.length > 0 && (
        <div className="mt-6">
          <ProductRail products={rest.slice(0, 8)} label="অফারের আরও পণ্য" />
        </div>
      )}
    </section>
  );
}
