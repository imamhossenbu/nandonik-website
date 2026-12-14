"use client";

import { useState } from "react";
import { RotateCcw, ShieldCheck, Truck } from "lucide-react";
import { WishlistButton } from "./WishlistButton";
import { AddToCartActions } from "./AddToCartActions";
import { ProductGallery } from "./ProductGallery";
import type { Category, Product } from "@/types";

export function ProductDetail({ product, category }: { product: Product; category: Category | null }) {
  const variantImages = product.variants.flatMap((v) => (v.image ? [v.image] : []));
  const images = Array.from(new Set([...product.images, ...variantImages]));
  // Same default as AddToCartActions: the first variant in stock.
  const initialVariant = product.variants.find((v) => v.stock > 0) ?? product.variants[0];
  const [active, setActive] = useState(initialVariant?.image ?? images[0]);

  return (
    <div className="grid gap-8 md:grid-cols-2 lg:gap-14">
      <ProductGallery images={images} active={active} onChange={setActive} alt={product.name} />
      <div className="space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            {category && <p className="text-gold text-sm font-semibold">{category.name}</p>}
            <h1 className="text-navy mt-1 text-2xl leading-snug font-bold sm:text-3xl">{product.name}</h1>
          </div>
          <WishlistButton productId={product.id} className="h-11 w-11 shrink-0" />
        </div>
        <AddToCartActions
          product={product}
          onVariantChange={(id) => {
            // A variant without its own photo shows the main product photo, never the previous variant's.
            setActive(product.variants.find((v) => v.id === id)?.image ?? images[0]);
          }}
        />
        <ul className="grid gap-3 rounded-2xl bg-cream/70 p-4 text-sm text-gray-700 ring-1 ring-gold/20 sm:grid-cols-3">
          <li className="flex items-center gap-2"><Truck className="text-navy h-5 w-5 shrink-0" />ক্যাশ অন ডেলিভারি</li>
          <li className="flex items-center gap-2"><ShieldCheck className="text-navy h-5 w-5 shrink-0" />100% আসল পণ্য</li>
          <li className="flex items-center gap-2"><RotateCcw className="text-navy h-5 w-5 shrink-0" />7 দিনে রিটার্ন</li>
        </ul>
        <div>
          <h2 className="text-navy mb-2 text-lg font-semibold">পণ্যের বিবরণ</h2>
          <p className="leading-relaxed whitespace-pre-line text-gray-600">{product.description}</p>
        </div>
      </div>
    </div>
  );
}
