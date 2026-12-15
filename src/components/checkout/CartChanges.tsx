"use client";

import { CircleAlert, Trash2 } from "lucide-react";
import { useEffect, useRef } from "react";
import { formatNumber, formatPrice } from "@/lib/utils/format";
import type { ChangedLine } from "@/lib/validation/order";
import type { CartItem } from "@/types";

export interface CartChange {
  productId: string;
  variantId: string | null;
  name: string;
  oldPrice: number;
  newPrice: number;
  /** Set when fewer are left than the customer wanted. */
  left: number | null;
  /** Sold out or no longer sold. */
  gone: boolean;
}

/** Compares the cart the customer saw with what the server reported. */
export function cartChanges(items: CartItem[], lines: ChangedLine[]): CartChange[] {
  return lines.flatMap((l) => {
    const item = items.find((i) => i.productId === l.productId && i.variantId === l.variantId);
    if (!item) return [];
    const stock = l.available ? (l.stock ?? 0) : 0;
    return {
      productId: l.productId,
      variantId: l.variantId,
      name: item.variantLabel ? `${item.name} (${item.variantLabel})` : item.name,
      oldPrice: item.price,
      newPrice: l.price ?? item.price,
      left: stock < item.qty ? stock : null,
      gone: stock <= 0,
    };
  });
}

export function CartChanges({ changes, inCart, onRemove }: { changes: CartChange[]; inCart: CartItem[]; onRemove: (c: CartChange) => void }) {
  const box = useRef<HTMLDivElement>(null);
  // On a phone the notice can be off screen when the button is pressed.
  useEffect(() => box.current?.scrollIntoView?.({ behavior: "smooth", block: "center" }), [changes]);
  const shown = changes.filter((c) => inCart.some((i) => i.productId === c.productId && i.variantId === c.variantId));
  if (shown.length === 0) return null;
  return (
    <div ref={box} data-testid="cart-changes" role="alert" className="rounded-2xl bg-amber-50 p-5 ring-1 ring-amber-200">
      <p className="flex items-center gap-2 font-semibold text-amber-900">
        <CircleAlert className="h-5 w-5 shrink-0" /> কার্টে কিছু বদলেছে — দেখে আবার কনফার্ম করুন
      </p>
      <ul className="mt-3 space-y-3 text-sm text-amber-900">
        {shown.map((c) => (
          <li key={`${c.productId}-${c.variantId}`}>
            <span className="font-semibold">{c.name}</span>
            {c.gone ? (
              <>
                <span> — এখন আর পাওয়া যাচ্ছে না।</span>
                <button type="button" aria-label={`${c.name} বাদ দিন`} onClick={() => onRemove(c)} className="mt-2 flex items-center gap-1.5 rounded-lg bg-white px-3 py-2 font-medium text-rose-600 ring-1 ring-rose-200 hover:bg-rose-50">
                  <Trash2 className="h-4 w-4" /> কার্ট থেকে বাদ দিন
                </button>
              </>
            ) : (
              <>
                {c.newPrice !== c.oldPrice && <span className="block">দাম <s>{formatPrice(c.oldPrice)}</s> থেকে <strong>{formatPrice(c.newPrice)}</strong> হয়েছে</span>}
                {c.left !== null && <span className="block">স্টকে আছে {formatNumber(c.left)}টি, তাই পরিমাণ কমানো হয়েছে</span>}
              </>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
