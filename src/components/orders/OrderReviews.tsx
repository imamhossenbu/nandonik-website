"use client";

import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import { Loader2, PencilLine } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { FormField, inputClass } from "@/components/ui/FormField";
import { StarInput, Stars } from "@/components/ui/Stars";
import { myReviews, sendReview, type MyReview } from "@/lib/actions/reviews";
import { cn } from "@/lib/utils/cn";
import type { Order, OrderItem } from "@/types";

const STATE: Record<MyReview["status"], { text: string; cls: string }> = {
  pending: { text: "অনুমোদনের অপেক্ষায়", cls: "bg-amber-50 text-amber-700 ring-amber-200" },
  approved: { text: "সাইটে দেখাচ্ছে", cls: "bg-emerald-50 text-emerald-700 ring-emerald-200" },
  hidden: { text: "সাইটে নেই", cls: "bg-gray-50 text-gray-600 ring-gray-200" },
};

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
  const [rating, setRating] = useState(mine?.rating ?? 0);
  const [body, setBody] = useState(mine?.body ?? "");
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const id = `review-${item.productId}`;

  const send = async () => {
    setBusy(true);
    const r = await sendReview({ orderId, productId: item.productId, rating, body }).catch(() => ({ ok: false as const, error: "ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন", fields: undefined }));
    setBusy(false);
    if (!r.ok) return setErrors(r.fields ?? { root: r.error });
    setErrors({});
    setOpen(false);
    onSent({ productId: item.productId, rating, body: body.trim(), status: "pending" });
  };

  return (
    <li className="py-3">
      <div className="flex items-center gap-3">
        <span className="bg-surface relative h-11 w-11 shrink-0 overflow-hidden rounded-lg"><Image src={item.image} alt="" fill sizes="44px" className="object-cover" /></span>
        <div className="min-w-0 flex-1">
          <p className="text-navy truncate text-sm font-medium">{item.name}</p>
          {mine && <p className="mt-0.5 flex flex-wrap items-center gap-2"><Stars rating={mine.rating} className="h-3.5" /><span className={cn("rounded-full px-2 py-px text-xs ring-1", STATE[mine.status].cls)}>{STATE[mine.status].text}</span></p>}
        </div>
        <Button type="button" size="sm" variant={mine ? "ghost" : "outline"} aria-expanded={open} aria-label={`${item.name}: ${mine ? "রিভিউ বদলান" : "রিভিউ লিখুন"}`} onClick={() => setOpen(!open)}><PencilLine className="h-4 w-4" /> {mine ? "বদলান" : "রিভিউ লিখুন"}</Button>
      </div>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }} className="overflow-hidden">
            <form noValidate onSubmit={(e) => { e.preventDefault(); send(); }} className="space-y-3 px-1 pt-4 pb-1">
              <div>
                <StarInput value={rating} onChange={setRating} invalid={!!errors.rating} />
                {errors.rating && <p role="alert" className="mt-1 text-sm text-rose-600">{errors.rating}</p>}
              </div>
              <FormField id={id} label="কেমন লেগেছে?" error={errors.body} hint="আপনার নাম আর জেলাসহ সাইটে দেখাবে, আমরা দেখে অনুমোদন করার পর">
                <textarea id={id} rows={3} maxLength={1000} value={body} onChange={(e) => setBody(e.target.value)} placeholder="যেমন: মান কেমন, ছবির সঙ্গে মিলেছে কি না, আবার কিনবেন কি না" aria-invalid={!!errors.body} className={inputClass(false)} />
              </FormField>
              {errors.root && <p role="alert" className="text-sm text-rose-600">{errors.root}</p>}
              <div className="flex gap-2">
                <Button type="submit" variant="cta" size="sm" disabled={busy}>{busy && <Loader2 className="h-4 w-4 animate-spin" />} রিভিউ পাঠান</Button>
                <Button type="button" variant="ghost" size="sm" onClick={() => setOpen(false)}>থাক</Button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
}
