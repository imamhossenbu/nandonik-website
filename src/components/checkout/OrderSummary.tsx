import Image from "next/image";
import { Banknote } from "lucide-react";
import { formatPrice, toBanglaDigits } from "@/lib/utils/format";
import type { CartItem, DeliveryZone } from "@/types";

interface Props {
  items: CartItem[];
  subtotal: number;
  deliveryCharge: number | null;
  zone: DeliveryZone | null;
}

export function OrderSummary({ items, subtotal, deliveryCharge, zone }: Props) {
  return (
    <div className="space-y-4 rounded-3xl bg-white p-5 ring-1 ring-navy/10 sm:p-6">
      <h2 className="text-navy text-lg font-semibold">অর্ডার সারাংশ</h2>
      <ul className="divide-y divide-navy/5">
        {items.map((i) => (
          <li key={`${i.productId}-${i.variantId}`} className="flex items-center gap-3 py-3">
            <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-sky/40">
              <Image src={i.image} alt={i.name} fill sizes="56px" className="object-cover" />
              <span className="bg-navy absolute -top-0 -right-0 grid h-5 min-w-5 place-items-center rounded-bl-lg px-1 text-[10px] font-bold text-white">
                {toBanglaDigits(i.qty)}
              </span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-navy truncate text-sm font-medium">{i.name}</p>
              {i.variantLabel && <p className="text-xs text-gray-500">{i.variantLabel}</p>}
            </div>
            <span className="text-navy text-sm font-semibold">{formatPrice(i.price * i.qty)}</span>
          </li>
        ))}
      </ul>
      <dl className="space-y-2 border-t border-navy/10 pt-4 text-sm">
        <div className="flex justify-between text-gray-600">
          <dt>সাবটোটাল</dt>
          <dd>{formatPrice(subtotal)}</dd>
        </div>
        <div className="flex justify-between text-gray-600">
          <dt>ডেলিভারি চার্জ {zone && <span className="text-xs">({zone === "inside_dhaka" ? "ঢাকার ভেতরে" : "ঢাকার বাইরে"})</span>}</dt>
          <dd data-testid="delivery-charge">{deliveryCharge === null ? "জেলা বাছাই করুন" : formatPrice(deliveryCharge)}</dd>
        </div>
        <div className="text-navy flex justify-between border-t border-dashed border-navy/15 pt-3 text-base font-bold">
          <dt>মোট</dt>
          <dd data-testid="order-total">{formatPrice(subtotal + (deliveryCharge ?? 0))}</dd>
        </div>
      </dl>
      <p className="flex items-center gap-2 rounded-xl bg-cream px-3 py-2.5 text-sm text-gray-700 ring-1 ring-gold/25">
        <Banknote className="text-navy h-5 w-5" />
        পেমেন্ট: <strong className="text-navy">ক্যাশ অন ডেলিভারি</strong>
      </p>
    </div>
  );
}
