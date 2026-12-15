"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Zap, ShoppingBag } from "lucide-react";
import toast from "react-hot-toast";
import { OfferCountdown } from "@/components/home/OfferCountdown";
import { Button } from "@/components/ui/Button";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { discountPercent, formatNumber, formatPrice } from "@/lib/utils/format";
import { useCartStore } from "@/store/cart";
import type { Product } from "@/types";
import { PriceTag } from "./PriceTag";
import { VariantPicker } from "./VariantPicker";

interface Props {
  product: Product;
  onVariantChange?: (variantId: string) => void;
}

export function AddToCartActions({ product, onVariantChange }: Props) {
  const router = useRouter();
  const addItem = useCartStore((s) => s.addItem);
  const hasVariants = product.variants.length > 0;
  const [selectedId, setSelectedId] = useState<string | null>(
    hasVariants ? (product.variants.find((v) => v.stock > 0) ?? product.variants[0]).id : null,
  );
  const [qty, setQty] = useState(1);

  const variant = product.variants.find((v) => v.id === selectedId) ?? null;
  const price = variant?.price ?? product.basePrice;
  const compareAt = variant ? variant.compareAtPrice : product.compareAtPrice;
  const stock = variant ? variant.stock : product.stock;
  const off = discountPercent(price, compareAt);

  const add = (): boolean => {
    const r = addItem(
      {
        productId: product.id,
        variantId: variant?.id ?? null,
        slug: product.slug,
        name: product.name,
        variantLabel: variant?.label,
        image: variant?.image ?? product.images[0],
        price,
        stock,
      },
      qty,
    );
    if (r.ok) toast.success("কার্টে যোগ হয়েছে");
    else if (r.reason === "max_stock") toast.error("স্টকে এর বেশি নেই — যতটুকু আছে কার্টে রাখা হয়েছে");
    else toast.error("এই পণ্যটি স্টকে নেই");
    return r.ok || r.reason === "max_stock";
  };

  const savings = compareAt && compareAt > price ? compareAt - price : 0;

  return (
    <div className="space-y-6">
      <div>
        <div className="flex flex-wrap items-center gap-3">
          <div data-testid="product-price">
            <PriceTag price={price} compareAtPrice={compareAt} size="lg" />
          </div>
          {off && <span className="rounded-full bg-[#bf4800]/10 px-2.5 py-1 text-sm font-semibold text-[#bf4800]">-{formatNumber(off)}%</span>}
        </div>
        {savings > 0 && <p className="mt-1.5 text-sm font-medium text-emerald-700">আপনি {formatPrice(savings)} সাশ্রয় করছেন</p>}
        {product.offer?.countdown && <div className="bg-surface mt-4 w-fit rounded-2xl p-3"><OfferCountdown endsAt={product.offer.endsAt} /></div>}
      </div>

      <VariantPicker
        product={product}
        selectedId={selectedId}
        onSelect={(id) => {
          setSelectedId(id);
          setQty(1);
          onVariantChange?.(id);
        }}
      />

      <p className="text-sm">
        {stock <= 0 ? (
          <span className="font-semibold text-rose-600">স্টক শেষ</span>
        ) : stock <= 5 ? (
          <span className="font-semibold text-amber-600">মাত্র {formatNumber(stock)}টি বাকি — তাড়াতাড়ি অর্ডার করুন</span>
        ) : (
          <span className="font-semibold text-emerald-600">স্টকে আছে</span>
        )}
      </p>

      {stock > 0 && (
        <div className="flex items-center gap-4">
          <span className="text-ink text-sm font-semibold">পরিমাণ</span>
          <QuantityStepper
            value={qty}
            min={1}
            max={stock}
            onChange={(n) => {
              if (n > stock) toast.error("স্টকে এর বেশি নেই");
              setQty(Math.max(1, Math.min(n, stock)));
            }}
          />
        </div>
      )}

      <div className="pb-safe fixed inset-x-0 bottom-16 z-30 grid grid-cols-2 gap-3 border-t border-black/5 bg-white/90 p-3 backdrop-blur-xl md:static md:z-auto md:border-0 md:bg-transparent md:p-0 md:backdrop-blur-none">
        <Button variant="outline" size="lg" className="px-3 text-sm whitespace-nowrap sm:px-7 sm:text-base" disabled={stock <= 0} onClick={add}>
          <ShoppingBag className="h-5 w-5" />
          কার্টে যোগ করুন
        </Button>
        <Button
          variant="cta"
          size="lg"
          className="px-3 text-sm whitespace-nowrap sm:px-7 sm:text-base"
          disabled={stock <= 0}
          onClick={() => {
            if (add()) router.push("/checkout");
          }}
        >
          <Zap className="h-5 w-5" />
          এখনই কিনুন
        </Button>
      </div>
    </div>
  );
}
