"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Flame, ShoppingBag } from "lucide-react";
import toast from "react-hot-toast";
import { OfferTimeLeft } from "@/components/home/OfferCountdown";
import { useShop } from "@/lib/shop-data";
import { cn } from "@/lib/utils/cn";
import { discountBadge, getDisplayPrice, getTotalStock } from "@/lib/utils/catalog";
import { formatNumber, formatPrice } from "@/lib/utils/format";
import { shopColors } from "@/lib/utils/variants";
import { useCartStore } from "@/store/cart";
import type { Product } from "@/types";
import { WishlistButton } from "./WishlistButton";

const LOW_STOCK = 5;

/**
 * The quick action sits on the photo: a round icon button on touch screens,
 * a full-width bar that slides up on hover (or keyboard focus) on desktop.
 */
const actionCls =
  "absolute right-2.5 bottom-2.5 z-10 grid h-10 w-10 place-items-center rounded-full bg-white text-ink transition-all duration-300 hover:bg-cta hover:text-white " +
  "lg:inset-x-3 lg:right-3 lg:bottom-3 lg:flex lg:h-11 lg:w-auto lg:translate-y-3 lg:items-center lg:justify-center lg:gap-2 lg:rounded-full lg:bg-cta lg:text-sm lg:font-medium lg:text-white lg:opacity-0 lg:ring-0 lg:group-hover:translate-y-0 lg:group-hover:opacity-100 lg:focus-visible:translate-y-0 lg:focus-visible:opacity-100 lg:hover:bg-cta-hover";

export function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  const addItem = useCartStore((s) => s.addItem);
  const { categories } = useShop();
  const { price, compareAtPrice } = getDisplayPrice(product);
  const off = discountBadge(product);
  const stock = getTotalStock(product);
  const soldOut = stock === 0;
  const href = `/product/${product.slug}`;
  const hasVariants = product.variants.length > 0;
  const colors = shopColors(product);
  const category = categories.find((c) => c.id === product.categoryId)?.name;
  const savings = compareAtPrice && compareAtPrice > price ? compareAtPrice - price : 0;
  const [photo, hoverPhoto] = product.images;

  const quickAdd = () => {
    const r = addItem({
      productId: product.id,
      variantId: null,
      slug: product.slug,
      name: product.name,
      image: photo,
      price: product.basePrice,
      stock: product.stock,
    });
    if (r.ok) toast.success("কার্টে যোগ হয়েছে");
    else toast.error("স্টকে এর বেশি নেই");
  };

  return (
    <motion.article
      whileHover={{ y: -4 }}
      transition={{ type: "spring", stiffness: 300, damping: 24 }}
      className="group relative flex flex-col overflow-hidden rounded-2xl bg-surface transition-shadow duration-300 hover:shadow-soft"
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-surface">
        <Link href={href} tabIndex={-1} className="absolute inset-0">
          <Image
            src={photo}
            alt={product.name}
            fill
            priority={priority}
            sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
            className={cn(
              "object-cover transition duration-700 ease-out group-hover:scale-[1.06]",
              hoverPhoto && "lg:group-hover:opacity-0",
              soldOut && "grayscale-[60%]",
            )}
          />
          {hoverPhoto && (
            <Image
              src={hoverPhoto}
              alt=""
              fill
              sizes="(min-width: 1024px) 25vw, 33vw"
              className="hidden scale-[1.06] object-cover opacity-0 transition duration-700 ease-out lg:block lg:group-hover:scale-100 lg:group-hover:opacity-100"
            />
          )}
          <span className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/15 to-transparent opacity-0 transition-opacity duration-300 lg:group-hover:opacity-100" />
        </Link>

        <div data-card-badges className="pointer-events-none absolute top-3 left-3 flex flex-col items-start gap-1.5">
          {off && !soldOut && (
            <span className="rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-[#bf4800]">{off}</span>
          )}
          {product.isNew && <span className="rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-[#bf4800]">নতুন</span>}
          {!soldOut && stock <= LOW_STOCK && (
            <span className="flex items-center gap-0.5 rounded-full bg-amber-50 px-2 py-1 text-xs font-semibold whitespace-nowrap text-amber-700">
              <Flame className="h-3.5 w-3.5" aria-hidden />
              মাত্র {formatNumber(stock)}টি বাকি
            </span>
          )}
        </div>
        <WishlistButton productId={product.id} className="absolute top-3 right-3 z-10" />

        {soldOut ? (
          <span className="absolute inset-x-3 bottom-3 rounded-xl bg-white/90 py-2 text-center text-sm font-semibold text-rose-600 backdrop-blur">
            স্টক শেষ
          </span>
        ) : hasVariants ? (
          <Link href={href} aria-label="অপশন বাছুন" className={actionCls}>
            <ArrowRight className="h-4.5 w-4.5 lg:hidden" />
            <span className="hidden lg:inline">অপশন বাছুন</span>
          </Link>
        ) : (
          <button type="button" aria-label="কার্টে যোগ করুন" onClick={quickAdd} className={actionCls}>
            <ShoppingBag className="h-4.5 w-4.5" />
            <span className="hidden lg:inline">কার্টে যোগ করুন</span>
          </button>
        )}
      </div>

      {/* Fixed rows so every card in a grid row lines up: meta · name (2 lines) · price · savings. */}
      <div className="flex flex-1 flex-col p-3.5 sm:p-4">
        <div className="flex h-5 items-center justify-between gap-2">
          {category && <p className="text-muted truncate text-xs">{category}</p>}
          {colors.length > 0 ? (
            <div aria-label={`রং: ${colors.map((c) => c.name).join(", ")}`} className="flex shrink-0 items-center -space-x-1">
              {colors.slice(0, 4).map((c) => (
                <span key={c.name} className="h-3.5 w-3.5 rounded-full ring-2 ring-white" style={{ backgroundColor: c.hex }} />
              ))}
            </div>
          ) : product.variantType === "size" ? (
            <span className="shrink-0 rounded-full bg-white px-2 py-0.5 text-xs font-medium text-muted">{formatNumber(product.variants.length)}টি সাইজ</span>
          ) : null}
        </div>

        <Link
          href={href}
          className="text-ink mt-1.5 line-clamp-2 h-[2.75rem] text-[15px] leading-[1.375rem] font-semibold transition-colors hover:text-cta"
        >
          <span className="absolute inset-0 lg:hidden" aria-hidden />
          {product.name}
        </Link>

        <div className="mt-3 flex items-baseline gap-2 pt-1">
          <span className="text-navy text-lg leading-none font-bold">
            {hasVariants && product.variants.length > 1 ? <span className="mr-1 text-xs font-medium text-gray-600">শুরু</span> : null}
            {formatPrice(price)}
          </span>
          {savings > 0 && <span className="text-[13px] leading-none text-gray-500 line-through">{formatPrice(compareAtPrice!)}</span>}
        </div>
        <div className="mt-2 flex h-4 items-center text-xs">
          {product.offer?.countdown && !soldOut ? <OfferTimeLeft endsAt={product.offer.endsAt} /> : savings > 0 && <span className="truncate font-semibold text-emerald-600">{formatPrice(savings)} সাশ্রয়</span>}
        </div>
      </div>
    </motion.article>
  );
}
