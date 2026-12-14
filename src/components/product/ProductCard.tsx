"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ShoppingBag } from "lucide-react";
import toast from "react-hot-toast";
import { Badge } from "@/components/ui/Badge";
import { buttonClasses, Button } from "@/components/ui/Button";
import { getDisplayPrice, getTotalStock } from "@/lib/utils/catalog";
import { discountPercent, toBanglaDigits } from "@/lib/utils/format";
import { useCartStore } from "@/store/cart";
import type { Product } from "@/types";
import { PriceTag } from "./PriceTag";
import { WishlistButton } from "./WishlistButton";

export function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  const addItem = useCartStore((s) => s.addItem);
  const { price, compareAtPrice } = getDisplayPrice(product);
  const off = discountPercent(price, compareAtPrice);
  const stock = getTotalStock(product);
  const href = `/product/${product.slug}`;
  const hasVariants = product.variants.length > 0;

  const quickAdd = () => {
    const r = addItem({
      productId: product.id,
      variantId: null,
      slug: product.slug,
      name: product.name,
      image: product.images[0],
      price: product.basePrice,
      stock: product.stock,
    });
    if (r.ok) toast.success("কার্টে যোগ হয়েছে");
    else toast.error("স্টকে এর বেশি নেই");
  };

  return (
    <motion.article
      whileHover={{ y: -4 }}
      transition={{ type: "spring", stiffness: 300, damping: 22 }}
      className="group relative flex flex-col overflow-hidden rounded-2xl bg-white ring-1 ring-navy/5 shadow-[0_2px_10px_-4px_rgba(30,58,95,0.12)] transition-shadow hover:shadow-[0_16px_32px_-12px_rgba(30,58,95,0.25)]"
    >
      <Link href={href} className="relative block aspect-square overflow-hidden bg-sky/30">
        <Image
          src={product.images[0]}
          alt={product.name}
          fill
          priority={priority}
          sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1.5">
          {off && <Badge>{toBanglaDigits(off)}% ছাড়</Badge>}
          {product.isNew && <Badge tone="navy">নতুন</Badge>}
        </div>
        {stock === 0 && (
          <div className="absolute inset-0 grid place-items-center bg-white/55">
            <Badge tone="danger" className="text-sm">স্টক শেষ</Badge>
          </div>
        )}
      </Link>
      <WishlistButton productId={product.id} className="absolute top-2.5 right-2.5 z-10" />
      <div className="flex flex-1 flex-col gap-2 p-3 sm:p-4">
        <Link href={href} className="text-navy line-clamp-2 min-h-[2.75em] text-[15px] leading-snug font-medium hover:underline">
          {product.name}
        </Link>
        <PriceTag price={price} compareAtPrice={compareAtPrice} />
        <div className="mt-auto pt-1">
          {stock === 0 ? null : hasVariants ? (
            <Link href={href} className={buttonClasses({ variant: "outline", size: "sm", className: "w-full" })}>
              বিস্তারিত দেখুন
            </Link>
          ) : (
            <Button variant="cta" size="sm" className="w-full" onClick={quickAdd}>
              <ShoppingBag className="h-4 w-4" />
              কার্টে যোগ করুন
            </Button>
          )}
        </div>
      </div>
    </motion.article>
  );
}
