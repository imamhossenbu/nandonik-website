"use client";

import Image from "next/image";
import Link from "next/link";
import { ShoppingBag, Trash2 } from "lucide-react";
import Skeleton from "react-loading-skeleton";
import toast from "react-hot-toast";
import { ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { useHydrated } from "@/lib/hooks/useHydrated";
import { formatPrice } from "@/lib/utils/format";
import { cartSubtotal, useCartStore } from "@/store/cart";

export function CartPageView() {
  const hydrated = useHydrated();
  const items = useCartStore((s) => s.items);
  const updateQty = useCartStore((s) => s.updateQty);
  const removeItem = useCartStore((s) => s.removeItem);

  if (!hydrated) return <Skeleton height={96} count={3} className="mb-3" borderRadius="1rem" />;
  if (items.length === 0) {
    return <EmptyState icon={ShoppingBag} title="আপনার কার্ট খালি" description="পছন্দের পণ্য কার্টে যোগ করুন।" actionHref="/shop" actionLabel="শপিং করুন" />;
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
      <ul className="divide-y divide-navy/5 rounded-3xl bg-white px-4 ring-1 ring-navy/10 sm:px-6">
        {items.map((item) => (
          <li key={`${item.productId}-${item.variantId}`} className="flex gap-4 py-5">
            <Link href={`/product/${item.slug}`} className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-sky/40">
              <Image src={item.image} alt={item.name} fill sizes="96px" className="object-cover" />
            </Link>
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <div className="flex justify-between gap-3">
                <div className="min-w-0">
                  <Link href={`/product/${item.slug}`} className="text-navy line-clamp-2 font-medium hover:underline">{item.name}</Link>
                  {item.variantLabel && <p className="text-sm text-gray-500">{item.variantLabel}</p>}
                  <p className="text-sm text-gray-500">{formatPrice(item.price)} / পিস</p>
                </div>
                <button type="button" aria-label={`${item.name} সরান`} onClick={() => removeItem(item.productId, item.variantId)} className="h-9 w-9 shrink-0 rounded-full text-gray-400 hover:bg-rose-50 hover:text-rose-500">
                  <Trash2 className="mx-auto h-4.5 w-4.5" />
                </button>
              </div>
              <div className="mt-auto flex items-center justify-between">
                <QuantityStepper
                  value={item.qty}
                  max={item.stock}
                  onChange={(q) => {
                    const r = updateQty(item.productId, item.variantId, q);
                    if (!r.ok) toast.error("স্টকে এর বেশি নেই");
                  }}
                />
                <span className="text-navy text-lg font-bold">{formatPrice(item.price * item.qty)}</span>
              </div>
            </div>
          </li>
        ))}
      </ul>
      <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
        <div className="space-y-3 rounded-3xl bg-white p-6 ring-1 ring-navy/10">
          <div className="text-navy flex justify-between text-lg font-bold">
            <span>সাবটোটাল</span>
            <span>{formatPrice(cartSubtotal(items))}</span>
          </div>
          <p className="text-sm text-gray-500">ডেলিভারি চার্জ: ঢাকার ভেতরে ৳৬০, বাইরে ৳১২০ — চেকআউটে যোগ হবে।</p>
          <ButtonLink href="/checkout" variant="cta" size="lg" className="w-full">চেকআউট করুন</ButtonLink>
          <ButtonLink href="/shop" variant="ghost" className="w-full">আরও কেনাকাটা করুন</ButtonLink>
        </div>
      </aside>
    </div>
  );
}
