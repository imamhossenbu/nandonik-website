"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ShoppingBag, Trash2, X } from "lucide-react";
import { useEffect } from "react";
import toast from "react-hot-toast";
import { buttonClasses } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { formatPrice } from "@/lib/utils/format";
import { cartSubtotal, useCartStore } from "@/store/cart";
import { useUiStore } from "@/store/ui";

export function CartDrawer() {
  const open = useUiStore((s) => s.cartOpen);
  const close = useUiStore((s) => s.closeCart);
  const items = useCartStore((s) => s.items);
  const updateQty = useCartStore((s) => s.updateQty);
  const removeItem = useCartStore((s) => s.removeItem);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, close]);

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
              <h2 className="text-navy text-lg font-semibold">আপনার কার্ট</h2>
              <button type="button" aria-label="বন্ধ করুন" onClick={close} className="grid h-10 w-10 place-items-center rounded-full text-navy hover:bg-sky/60">
                <X className="h-5 w-5" />
              </button>
            </div>

            {items.length === 0 ? (
              <div className="flex flex-1 items-center">
                <EmptyState icon={ShoppingBag} title="আপনার কার্ট খালি" description="পছন্দের পণ্য কার্টে যোগ করুন।" />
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
