"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ShoppingBag, Trash2, X } from "lucide-react";
import { useRef } from "react";
import toast from "react-hot-toast";
import { buttonClasses } from "@/components/ui/Button";
import { CATEGORIES } from "@/data/categories";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { useDialogFocus } from "@/lib/hooks/useDialogFocus";
import { formatNumber, formatPrice } from "@/lib/utils/format";
import { cartCount, cartSubtotal, useCartStore } from "@/store/cart";
import { useUiStore } from "@/store/ui";

export function CartDrawer() {
  const open = useUiStore((s) => s.cartOpen);
  const close = useUiStore((s) => s.closeCart);
  const items = useCartStore((s) => s.items);
  const updateQty = useCartStore((s) => s.updateQty);
  const removeItem = useCartStore((s) => s.removeItem);

  const panel = useRef<HTMLElement>(null);
  useDialogFocus(open, panel, close);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50">
          <motion.div
            className="absolute inset-0 bg-navy-dark/40 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={close}
          />
          <motion.aside
            ref={panel}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label="শপিং কার্ট"
            className="absolute top-0 right-0 flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
          >
            <div className="flex items-center justify-between border-b border-navy/10 px-5 py-4">
              <h2 className="text-navy flex items-baseline gap-2 text-lg font-semibold">
                আপনার কার্ট
                {items.length > 0 && <span className="text-sm font-medium text-gray-500">({formatNumber(cartCount(items))}টি পণ্য)</span>}
              </h2>
              <button type="button" aria-label="বন্ধ করুন" onClick={close} className="grid h-10 w-10 place-items-center rounded-full text-navy hover:bg-sky/60">
                <X className="h-5 w-5" />
              </button>
            </div>

            {items.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center overflow-y-auto px-6 py-10 text-center">
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 260, damping: 18, delay: 0.1 }}
                  className="relative mb-5"
                >
                  <span className="bg-gold/15 absolute inset-0 animate-ping rounded-full [animation-duration:2.4s]" />
                  <span className="bg-brand-gradient relative grid h-24 w-24 place-items-center rounded-full ring-1 ring-gold/30">
                    <ShoppingBag className="text-navy h-10 w-10" strokeWidth={1.5} />
                  </span>
                </motion.div>
                <h3 className="text-navy text-xl font-bold">আপনার কার্ট খালি</h3>
                <p className="mt-1.5 max-w-xs text-sm text-gray-500">পছন্দের পণ্য বেছে কার্টে যোগ করুন — ডেলিভারির সময় টাকা দিন।</p>
                <Link href="/shop" onClick={close} className={buttonClasses({ variant: "cta", className: "mt-6 w-full max-w-xs" })}>
                  শপিং শুরু করুন <ArrowRight className="h-4 w-4" />
                </Link>

                <div className="mt-10 w-full">
                  <p className="mb-3 text-xs font-semibold tracking-wide text-gray-400 uppercase">ক্যাটাগরি দেখুন</p>
                  <div className="grid grid-cols-3 gap-3">
                    {CATEGORIES.map((c) => (
                      <Link
                        key={c.id}
                        href={`/category/${c.slug}`}
                        onClick={close}
                        className="group rounded-2xl bg-cream/70 p-2 ring-1 ring-navy/5 transition hover:ring-gold/40"
                      >
                        <span className="relative mb-2 block aspect-square overflow-hidden rounded-xl">
                          <Image src={c.image} alt="" fill sizes="120px" className="object-cover transition duration-500 group-hover:scale-110" />
                        </span>
                        <span className="text-navy text-sm font-semibold">{c.name}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <>
                <ul className="flex-1 divide-y divide-navy/5 overflow-y-auto px-5">
                  {items.map((item) => (
                    <li key={`${item.productId}-${item.variantId}`} className="flex gap-3 py-4">
                      <Link href={`/product/${item.slug}`} onClick={close} className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-sky/40">
                        <Image src={item.image} alt={item.name} fill sizes="80px" className="object-cover" />
                      </Link>
                      <div className="flex min-w-0 flex-1 flex-col">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-navy truncate font-medium">{item.name}</p>
                            {item.variantLabel && <p className="text-xs text-gray-500">{item.variantLabel}</p>}
                          </div>
                          <button
                            type="button"
                            aria-label={`${item.name} সরান`}
                            onClick={() => removeItem(item.productId, item.variantId)}
                            className="text-gray-400 hover:text-rose-500"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                        <div className="mt-auto flex items-center justify-between pt-2">
                          <QuantityStepper
                            size="sm"
                            value={item.qty}
                            min={1}
                            max={item.stock}
                            onChange={(q) => {
                              const r = updateQty(item.productId, item.variantId, q);
                              if (!r.ok) toast.error("স্টকে এর বেশি নেই");
                            }}
                          />
                          <span className="text-navy font-semibold">{formatPrice(item.price * item.qty)}</span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
                <div className="space-y-3 border-t border-navy/10 bg-cream/60 px-5 py-4">
                  <div className="flex items-center justify-between text-navy">
                    <span>সাবটোটাল</span>
                    <span data-testid="cart-subtotal" className="text-lg font-bold">{formatPrice(cartSubtotal(items))}</span>
                  </div>
                  <p className="text-xs text-gray-500">ডেলিভারি চার্জ চেকআউটে যোগ হবে।</p>
                  <div className="grid grid-cols-2 gap-3">
                    <Link href="/cart" onClick={close} className={buttonClasses({ variant: "outline" })}>কার্ট দেখুন</Link>
                    <Link href="/checkout" onClick={close} className={buttonClasses({ variant: "cta" })}>চেকআউট</Link>
                  </div>
                </div>
              </>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
