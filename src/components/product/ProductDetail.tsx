"use client";

import Link from "next/link";
import { useState } from "react";
import { BadgeCheck, Banknote, RotateCcw, Truck } from "lucide-react";
import { STORE } from "@/config/store";
import { formatPrice } from "@/lib/utils/format";
import type { Category, Product } from "@/types";
import { AddToCartActions } from "./AddToCartActions";
import { ProductGallery } from "./ProductGallery";
import { ProductInfoTabs } from "./ProductInfoTabs";
import { WishlistButton } from "./WishlistButton";

const TRUST = [
  { icon: BadgeCheck, title: "100% আসল পণ্য", text: "যাচাই করা মান" },
  { icon: RotateCcw, title: "7 দিনে রিটার্ন", text: "সহজ রিটার্ন" },
  { icon: Banknote, title: "ক্যাশ অন ডেলিভারি", text: "হাতে পেয়ে টাকা" },
];

export function ProductDetail({ product, category }: { product: Product; category: Category | null }) {
  const variantImages = product.variants.flatMap((v) => (v.image ? [v.image] : []));
  const images = Array.from(new Set([...product.images, ...variantImages]));
  // Same default as AddToCartActions: the first variant in stock.
  const initialVariant = product.variants.find((v) => v.stock > 0) ?? product.variants[0];
  const [active, setActive] = useState(initialVariant?.image ?? images[0]);

  return (
    <>
      <div className="grid gap-8 lg:grid-cols-[1.1fr_1fr] lg:gap-12">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <ProductGallery images={images} active={active} onChange={setActive} alt={product.name} />
        </div>

        <div className="space-y-6">
          <div>
            <div className="mb-3 flex flex-wrap items-center gap-2">
              {category && (
                <Link href={`/category/${category.slug}`} className="bg-gold/12 text-gold hover:bg-gold/20 rounded-full px-3 py-1 text-xs font-semibold transition">
                  {category.name}
                </Link>
              )}
              {product.isNew && <span className="bg-navy rounded-full px-3 py-1 text-xs font-semibold text-white">নতুন</span>}
            </div>
            <div className="flex items-start justify-between gap-4">
              <h1 className="text-navy text-2xl leading-snug font-bold sm:text-[2rem]">{product.name}</h1>
              <WishlistButton productId={product.id} className="h-11 w-11 shrink-0" />
            </div>
          </div>

          <AddToCartActions
            product={product}
            onVariantChange={(id) => {
              // A variant without its own photo shows the main product photo, never the previous variant's.
              setActive(product.variants.find((v) => v.id === id)?.image ?? images[0]);
            }}
          />

          <div data-testid="delivery-info" className="divide-y divide-navy/6 rounded-2xl ring-1 ring-navy/8">
            <div className="flex items-center gap-3 p-4">
              <span className="bg-sky/70 text-navy grid h-10 w-10 shrink-0 place-items-center rounded-full">
                <Truck className="h-5 w-5" />
              </span>
              <div className="text-sm">
                <p className="text-navy font-semibold">হোম ডেলিভারি</p>
                <p className="text-gray-600">
                  ঢাকার ভেতরে {formatPrice(STORE.deliveryCharge.inside_dhaka)} (1–2 দিন) · ঢাকার বাইরে {formatPrice(STORE.deliveryCharge.outside_dhaka)} (2–4 দিন)
                </p>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2 p-4">
              {TRUST.map(({ icon: Icon, title, text }) => (
                <div key={title} className="flex flex-col items-center gap-1 text-center">
                  <Icon className="text-gold h-5 w-5" />
                  <span className="text-navy text-xs font-semibold sm:text-sm">{title}</span>
                  <span className="text-[11px] text-gray-500">{text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <ProductInfoTabs description={product.description} />
    </>
  );
}
