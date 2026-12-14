"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { Package, RotateCcw, Truck } from "lucide-react";
import { formatNumber, formatPrice } from "@/lib/utils/format";
import type { CartItem, DeliveryZone } from "@/types";

interface Props {
  items: CartItem[];
  subtotal: number;
  deliveryCharge: number | null;
  zone: DeliveryZone | null;
}

/** Re-animates its text whenever the value changes. */
function Rolling({ value, className, testId }: { value: string; className?: string; testId?: string }) {
  return (
    <span className="relative inline-flex overflow-hidden" data-testid={testId}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={value}
          initial={{ y: "100%", opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: "-100%", opacity: 0 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className={className}
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export function OrderSummary({ items, subtotal, deliveryCharge, zone }: Props) {
  const count = items.reduce((n, i) => n + i.qty, 0);
  return (
    <div className="overflow-hidden rounded-3xl bg-white ring-1 ring-navy/8 shadow-soft">
      <div className="bg-navy flex items-center justify-between px-5 py-4 text-white sm:px-6">
        <h2 className="flex items-center gap-2 text-lg font-bold">
          <Package className="text-gold h-5 w-5" /> অর্ডার সারাংশ
        </h2>
        <span className="rounded-full bg-white/10 px-2.5 py-1 text-xs">{formatNumber(count)}টি পণ্য</span>
      </div>
      <div className="space-y-4 p-5 sm:p-6">
        <ul className="max-h-72 space-y-3 overflow-y-auto pr-1 [scrollbar-width:thin]">
          {items.map((i) => (
            <li key={`${i.productId}-${i.variantId}`} className="flex items-center gap-3">
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl bg-sky/40 ring-1 ring-navy/5">
                <Image src={i.image} alt={i.name} fill sizes="64px" className="object-cover" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-navy line-clamp-2 text-sm font-semibold">{i.name}</p>
                <p className="mt-0.5 text-xs text-gray-500">
                  {i.variantLabel && <span>{i.variantLabel} · </span>}
                  {formatNumber(i.qty)} × {formatPrice(i.price)}
                </p>
              </div>
              <span className="text-navy text-sm font-bold">{formatPrice(i.price * i.qty)}</span>
            </li>
          ))}
        </ul>
        <dl className="space-y-2.5 border-t border-dashed border-navy/15 pt-4 text-sm">
          <div className="flex justify-between text-gray-600">
            <dt>সাবটোটাল</dt>
            <dd>{formatPrice(subtotal)}</dd>
          </div>
          <div className="flex items-center justify-between text-gray-600">
            <dt className="flex items-center gap-1.5">
              <Truck className="h-4 w-4" /> ডেলিভারি চার্জ
              {zone && <span className="rounded-full bg-sky/60 px-2 py-0.5 text-[11px] text-navy">{zone === "inside_dhaka" ? "ঢাকার ভেতরে" : "ঢাকার বাইরে"}</span>}
            </dt>
            <dd>
              <Rolling
                testId="delivery-charge"
                value={deliveryCharge === null ? "জেলা বাছাই করুন" : formatPrice(deliveryCharge)}
                className={deliveryCharge === null ? "text-xs text-amber-600" : "text-navy font-medium"}
              />
            </dd>
          </div>
          <div className="text-navy flex items-end justify-between rounded-2xl bg-cream px-4 py-3 ring-1 ring-gold/25">
            <dt className="font-semibold">
              মোট
              <span className="block text-xs font-normal text-gray-500">ডেলিভারি চার্জসহ</span>
            </dt>
            <dd className="text-2xl font-extrabold">
              <Rolling testId="order-total" value={formatPrice(subtotal + (deliveryCharge ?? 0))} />
            </dd>
          </div>
        </dl>
        <p className="flex items-center gap-2 text-xs text-gray-500">
          <RotateCcw className="text-gold h-4 w-4" /> ডেলিভারির সময় পণ্য দেখে নিন — সমস্যা হলে সাথে সাথে ফেরত
        </p>
      </div>
    </div>
  );
}
