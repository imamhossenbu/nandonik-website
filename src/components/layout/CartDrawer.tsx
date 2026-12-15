"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Banknote, Flame, ShoppingBag, Trash2, Truck, X } from "lucide-react";
import { useRef } from "react";
import toast from "react-hot-toast";
import { buttonClasses } from "@/components/ui/Button";
import { useShop, type ShopData } from "@/lib/shop-data";
import { getDisplayPrice } from "@/lib/utils/catalog";
import type { CartItem } from "@/types";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { useDialogFocus } from "@/lib/hooks/useDialogFocus";
import { formatNumber, formatPrice } from "@/lib/utils/format";
import { cartCount, cartSubtotal, useCartStore } from "@/store/cart";
import { useUiStore } from "@/store/ui";

/** Catalogue details the cart line itself doesn't store: category, option name and the old price. */
function lineInfo(item: CartItem, { products, categories }: ShopData) {
  const p = products.find((x) => x.id === item.productId);
  const v = p?.variants.find((x) => x.id === item.variantId);
  const compareAt = v ? v.compareAtPrice : p?.compareAtPrice;
  return {
    category: categories.find((c) => c.id === p?.categoryId)?.name,
    option: item.variantLabel ? `${p?.variantType === "both" ? "রং ও সাইজ" : p?.variantType === "color" ? "রং" : "সাইজ"}: ${item.variantLabel}` : undefined,
    compareAt: compareAt && compareAt > item.price ? compareAt : undefined,
    saved: compareAt && compareAt > item.price ? (compareAt - item.price) * item.qty : 0,
  };
}

/** One product from each category the cart doesn't have yet. */
function suggestions(items: CartItem[], { products, categories }: ShopData) {
  const inCart = new Set(items.map((i) => products.find((p) => p.id === i.productId)?.categoryId));
  return categories.filter((c) => !inCart.has(c.id))
    .map((c) => products.filter((p) => p.categoryId === c.id).sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured))[0])
    .filter(Boolean)
    .slice(0, 3);
}

export function CartDrawer() {
  const shop = useShop();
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
            className="absolute top-0 right-0 flex h-full w-full max-w-md flex-col bg-white shadow-pop"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
          >
            <div className="flex items-center justify-between border-b border-black/5 px-5 py-4">
              <h2 className="text-ink flex items-baseline gap-2 text-lg font-semibold">
                আপনার কার্ট
                {items.length > 0 && <span className="text-sm font-medium text-gray-600">({formatNumber(cartCount(items))}টি পণ্য)</span>}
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
                <p className="mt-1.5 max-w-xs text-sm text-gray-600">পছন্দের পণ্য বেছে কার্টে যোগ করুন — ডেলিভারির সময় টাকা দিন।</p>
                <Link href="/shop" onClick={close} className={buttonClasses({ variant: "cta", className: "mt-6 w-full max-w-xs" })}>
                  শপিং শুরু করুন <ArrowRight className="h-4 w-4" />
                </Link>

                <div className="mt-10 w-full">
                  <p className="mb-3 text-xs font-semibold tracking-wide text-gray-500 uppercase">ক্যাটাগরি দেখুন</p>
                  <div className="grid grid-cols-4 gap-2">
                    {shop.categories.map((c) => (
                      <Link
                        key={c.id}
                        href={`/category/${c.slug}`}
                        onClick={close}
                        className="group rounded-xl bg-cream/70 p-2 ring-1 ring-navy/5 transition hover:ring-gold/40"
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
                <div className="flex-1 overflow-y-auto">
                <ul className="divide-y divide-black/5 px-5">
                  {items.map((item) => {
                    const info = lineInfo(item, shop);
                    return (
                    <li key={`${item.productId}-${item.variantId}`} data-testid="cart-line" className="flex gap-3.5 py-4">
                      <Link href={`/product/${item.slug}`} onClick={close} className="bg-surface relative h-24 w-20 shrink-0 overflow-hidden rounded-xl">
                        <Image src={item.image} alt={item.name} fill sizes="80px" className="object-cover" />
                      </Link>
                      <div className="flex min-w-0 flex-1 flex-col">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            {info.category && <p className="text-muted text-xs">{info.category}</p>}
                            <Link href={`/product/${item.slug}`} onClick={close} className="text-ink line-clamp-2 leading-snug font-semibold hover:underline">{item.name}</Link>
                            <p className="text-muted mt-0.5 text-sm">
                              {info.option && <>{info.option} · </>}
                              {formatPrice(item.price)} × {formatNumber(item.qty)}
                            </p>
                          </div>
                          <button
                            type="button"
                            aria-label={`${item.name} সরান`}
                            onClick={() => removeItem(item.productId, item.variantId)}
                            className="-mt-1 -mr-1 grid h-8 w-8 shrink-0 place-items-center rounded-full text-gray-500 hover:bg-rose-50 hover:text-rose-500"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                        <div className="mt-auto flex items-end justify-between gap-2 pt-2">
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
                          <div className="text-right leading-tight">
                            {info.compareAt && <p className="text-xs text-gray-500 line-through">{formatPrice(info.compareAt * item.qty)}</p>}
                            <p className="text-ink font-semibold">{formatPrice(item.price * item.qty)}</p>
                          </div>
                        </div>
                        {(info.saved > 0 || item.stock <= 5) && (
                          <div className="mt-2 flex flex-wrap gap-1.5 text-xs font-medium">
                            {info.saved > 0 && <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-emerald-700">{formatPrice(info.saved)} সাশ্রয়</span>}
                            {item.stock <= 5 && (
                              <span className="flex items-center gap-0.5 rounded-full bg-amber-50 px-2 py-0.5 text-amber-700">
                                <Flame className="h-3 w-3" /> মাত্র {formatNumber(item.stock)}টি বাকি
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    </li>
                    );
                  })}
                </ul>
                {suggestions(items, shop).length > 0 && (
                  <div className="border-t border-black/5 px-5 py-5">
                    <p className="text-ink mb-3 font-semibold">এর সাথে নিতে পারেন</p>
                    <ul aria-label="এর সাথে নিতে পারেন" className="space-y-2.5">
                      {suggestions(items, shop).map((p) => (
                        <li key={p.id}>
                          <Link href={`/product/${p.slug}`} onClick={close} className="bg-surface group flex items-center gap-3 rounded-xl p-2 pr-3 transition hover:bg-gray-100">
                            <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg">
                              <Image src={p.images[0]} alt="" fill sizes="56px" className="object-cover" />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="text-muted block text-xs">{shop.categories.find((c) => c.id === p.categoryId)?.name}</span>
                              <span className="text-ink block truncate text-sm font-semibold">{p.name}</span>
                            </span>
                            <span className="text-ink text-sm font-semibold">{p.variants.length > 1 ? "শুরু " : ""}{formatPrice(getDisplayPrice(p).price)}</span>
                            <ArrowRight className="text-muted h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                </div>
                <div className="space-y-3 border-t border-black/5 bg-white px-5 py-4 shadow-[0_-8px_24px_-16px_rgba(0,0,0,0.25)]">
                  {(() => {
                    const saved = items.reduce((n, i) => n + lineInfo(i, shop).saved, 0);
                    return saved > 0 ? (
                      <div className="flex items-center justify-between text-sm text-emerald-700">
                        <span>মোট সাশ্রয়</span>
                        <span data-testid="cart-savings" className="font-semibold">{formatPrice(saved)}</span>
                      </div>
                    ) : null;
                  })()}
                  <div className="text-ink flex items-center justify-between">
                    <span>সাবটোটাল</span>
                    <span data-testid="cart-subtotal" className="text-lg font-bold">{formatPrice(cartSubtotal(items))}</span>
                  </div>
                  <div data-testid="cart-delivery-note" className="bg-surface text-muted space-y-1 rounded-lg px-3 py-2 text-xs">
                    <p className="flex items-center gap-1.5"><Truck className="h-3.5 w-3.5" /> ডেলিভারি: ঢাকায় {formatPrice(shop.settings.deliveryCharge.inside_dhaka)} · বাইরে {formatPrice(shop.settings.deliveryCharge.outside_dhaka)} (চেকআউটে যোগ হবে)</p>
                    <p className="flex items-center gap-1.5"><Banknote className="h-3.5 w-3.5" /> অগ্রিম লাগবে না — হাতে পেয়ে টাকা দিন</p>
                  </div>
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
