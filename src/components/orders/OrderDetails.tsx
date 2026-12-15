import Image from "next/image";
import Link from "next/link";
import { Banknote, FileText, MapPin, Phone, User } from "lucide-react";
import { formatNumber, formatPrice } from "@/lib/utils/format";
import type { Order } from "@/types";
import { OrderReviews } from "./OrderReviews";
import { OrderTimeline } from "./OrderTimeline";

/** Full view of one order: progress, items, delivery address and totals. */
export function OrderDetails({ order }: { order: Order }) {
  return (
    <div className="space-y-6">
      <OrderTimeline status={order.status} history={order.statusHistory ?? []} />
      <OrderReviews order={order} />
      <div className="grid gap-4 md:grid-cols-[1fr_280px]">
        <div className="rounded-xl bg-white p-4 ring-1 ring-navy/8">
          <div className="mb-3 flex items-center justify-between gap-3">
            <p className="text-navy text-sm font-bold">পণ্যসমূহ</p>
            <Link href={`/invoice?order=${order.orderNumber}`} className="text-cta flex items-center gap-1 text-sm font-medium hover:underline"><FileText className="h-4 w-4" /> ইনভয়েস</Link>
          </div>
          <ul className="space-y-3">
            {order.items.map((i) => (
              <li key={`${i.productId}-${i.variantId}`} className="flex items-center gap-3">
                <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-sky/40">
                  <Image src={i.image} alt={i.name} fill sizes="56px" className="object-cover" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-navy truncate text-sm font-semibold">{i.name}</p>
                  <p className="text-xs text-gray-600">
                    {i.variantLabel && `${i.variantLabel} · `}
                    {formatNumber(i.qty)} × {formatPrice(i.price)}
                  </p>
                </div>
                <span className="text-navy text-sm font-bold">{formatPrice(i.price * i.qty)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-4 space-y-1.5 border-t border-dashed border-navy/15 pt-3 text-sm">
            <div className="flex justify-between text-gray-600"><dt>সাবটোটাল</dt><dd>{formatPrice(order.subtotal)}</dd></div>
            <div className="flex justify-between text-gray-600"><dt>ডেলিভারি চার্জ</dt><dd>{formatPrice(order.deliveryCharge)}</dd></div>
            <div className="text-navy flex justify-between pt-1 text-base font-bold"><dt>মোট</dt><dd>{formatPrice(order.total)}</dd></div>
          </dl>
        </div>
        <div className="space-y-3 rounded-xl bg-cream/70 p-4 text-sm ring-1 ring-gold/20">
          <p className="text-navy font-bold">ডেলিভারি তথ্য</p>
          <p className="flex gap-2 text-gray-700"><User className="text-gold mt-0.5 h-4 w-4 shrink-0" />{order.customerName}</p>
          <p className="flex gap-2 text-gray-700"><Phone className="text-gold mt-0.5 h-4 w-4 shrink-0" />{order.phone}</p>
          <p className="flex gap-2 text-gray-700"><MapPin className="text-gold mt-0.5 h-4 w-4 shrink-0" />{order.address}, {order.upazila ? `${order.upazila}, ` : ""}{order.district}</p>
          <p className="flex gap-2 text-gray-700"><Banknote className="text-gold mt-0.5 h-4 w-4 shrink-0" />ক্যাশ অন ডেলিভারি</p>
        </div>
      </div>
    </div>
  );
}
