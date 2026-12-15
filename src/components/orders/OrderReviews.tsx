"use client";

import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import { PencilLine } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Stars } from "@/components/ui/Stars";
import { myReviews, type MyReview } from "@/lib/actions/reviews";
import { cn } from "@/lib/utils/cn";
import type { Order, OrderItem } from "@/types";
import { REVIEW_STATE } from "./review-state";
import { ReviewForm } from "./ReviewForm";

/** Reviews of the products in a delivered order; nothing before that. */
export function OrderReviews({ order }: { order: Order }) {
  const delivered = order.status === "delivered";
  const [written, setWritten] = useState<MyReview[] | null>(null);
  useEffect(() => {
    if (!delivered) return;
    let live = true;
    myReviews(order.id).catch(() => []).then((r) => live && setWritten(r));
    return () => { live = false; };
  }, [order.id, delivered]);
  if (!delivered || written === null) return null;
  // One review per product, whatever sizes or colours were bought.
  const products = order.items.filter((i, n) => order.items.findIndex((x) => x.productId === i.productId) === n);
  return (
    <section aria-label="রিভিউ" className="animate-row rounded-xl bg-white p-4 ring-1 ring-navy/8">
      <p className="text-navy text-sm font-bold">পণ্যগুলো কেমন লাগল?</p>
      <p className="text-xs text-gray-600">আপনার মতামত অন্য ক্রেতাদের বাছতে সাহায্য করে</p>
      <ul className="mt-2 divide-y divide-black/5">
        {products.map((i) => <Line key={i.productId} orderId={order.id} item={i} mine={written.find((r) => r.productId === i.productId)} onSent={(r) => setWritten((w) => [...(w ?? []).filter((x) => x.productId !== r.productId), r])} />)}
      </ul>
    </section>
  );
}

function Line({ orderId, item, mine, onSent }: { orderId: string; item: OrderItem; mine?: MyReview; onSent: (r: MyReview) => void }) {
  const [open, setOpen] = useState(false);

  return (
    <li className="py-3">
      <div className="flex items-center gap-3">
        <span className="bg-surface relative h-11 w-11 shrink-0 overflow-hidden rounded-lg"><Image src={item.image} alt="" fill sizes="44px" className="object-cover" /></span>
        <div className="min-w-0 flex-1">
          <p className="text-navy truncate text-sm font-medium">{item.name}</p>
          {mine && <p className="mt-0.5 flex flex-wrap items-center gap-2"><Stars rating={mine.rating} className="h-3.5" /><span className={cn("rounded-full px-2 py-px text-xs ring-1", REVIEW_STATE[mine.status].cls)}>{REVIEW_STATE[mine.status].text}</span></p>}
        </div>
        <Button type="button" size="sm" variant={mine ? "ghost" : "outline"} aria-expanded={open} aria-label={`${item.name}: ${mine ? "রিভিউ বদলান" : "রিভিউ লিখুন"}`} onClick={() => setOpen(!open)}><PencilLine className="h-4 w-4" /> {mine ? "বদলান" : "রিভিউ লিখুন"}</Button>
      </div>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }} className="overflow-hidden">
            <ReviewForm orderId={orderId} productId={item.productId} mine={mine} onCancel={() => setOpen(false)} onSent={(r) => { setOpen(false); onSent(r); }} />
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
}
