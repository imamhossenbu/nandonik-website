"use client";

import { AnimatePresence, motion } from "framer-motion";
import { BadgeCheck, MessageSquareHeart } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Stars } from "@/components/ui/Stars";
import type { PublicReview } from "@/lib/api/content";
import { averageOf } from "@/lib/reviews";
import { cn } from "@/lib/utils/cn";
import { formatDate, formatNumber } from "@/lib/utils/format";
import { WriteReview } from "./WriteReview";

const STEP = 6;

/** What buyers of this product wrote, after the shop approved it. */
export function ProductReviews({ productId, reviews }: { productId: string; reviews: PublicReview[] }) {
  const [only, setOnly] = useState<number | null>(null);
  const [limit, setLimit] = useState(STEP);
  if (reviews.length === 0) {
    return (
      <div className="bg-surface flex flex-col items-center rounded-2xl px-6 py-10 text-center">
        <MessageSquareHeart className="text-gold h-9 w-9" strokeWidth={1.5} />
        <p className="text-ink mt-3 font-semibold">এখনো কোনো রিভিউ নেই</p>
        <p className="text-muted mt-1 max-w-md text-sm">পণ্যটি কিনে থাকলে প্রথম রিভিউটি আপনিই লিখুন।</p>
        <div className="mt-5 w-full max-w-lg"><WriteReview productId={productId} /></div>
      </div>
    );
  }
  const average = averageOf(reviews);
  const list = only ? reviews.filter((r) => r.rating === only) : reviews;
  return (
    <div className="grid gap-8 lg:grid-cols-[280px_1fr] lg:gap-12">
      <div className="lg:sticky lg:top-28 lg:self-start">
        <div className="flex items-end gap-3">
          <p className="text-ink text-5xl leading-none font-bold tabular-nums">{average.toFixed(1)}</p>
          <div><Stars rating={average} className="h-5" /><p className="text-muted text-sm">{formatNumber(reviews.length)}টি রিভিউ</p></div>
        </div>
        <div className="mt-5 space-y-1">
          {[5, 4, 3, 2, 1].map((n) => {
            const count = reviews.filter((r) => r.rating === n).length;
            return (
              <button key={n} type="button" aria-pressed={only === n} disabled={count === 0} aria-label={`${n} তারা: ${count}টি`} onClick={() => { setOnly(only === n ? null : n); setLimit(STEP); }} className={cn("flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm transition disabled:opacity-45", only === n ? "bg-gold/12" : "enabled:hover:bg-surface")}>
                <span className="text-ink w-9 text-left">{n} ★</span>
                <span className="h-2 flex-1 overflow-hidden rounded-full bg-black/8"><motion.span initial={{ width: 0 }} whileInView={{ width: `${(count / reviews.length) * 100}%` }} viewport={{ once: true }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }} className="bg-gold block h-full rounded-full" /></span>
                <span className="text-muted w-6 text-right tabular-nums">{count}</span>
              </button>
            );
          })}
        </div>
        <div className="mt-6"><WriteReview productId={productId} /></div>
      </div>
      <div>
        <ul className="divide-y divide-black/6">
          <AnimatePresence mode="popLayout" initial={false}>
            {list.slice(0, limit).map((r) => (
              <motion.li layout="position" key={r.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} className="py-5 first:pt-0">
                <div className="flex items-center gap-3">
                  <span aria-hidden className="bg-navy text-gold grid h-10 w-10 shrink-0 place-items-center rounded-full font-bold">{r.name.charAt(0)}</span>
                  <div className="min-w-0 flex-1">
                    <p className="text-ink truncate font-semibold">{r.name}</p>
                    <p className="text-muted flex flex-wrap items-center gap-x-2 text-xs"><span>{r.district}</span><span className="flex items-center gap-1 text-emerald-700"><BadgeCheck className="h-3.5 w-3.5" /> কিনে রিভিউ দিয়েছেন</span></p>
                  </div>
                  <span className="text-right"><Stars rating={r.rating} /><span className="text-muted block text-xs">{formatDate(r.at)}</span></span>
                </div>
                <p className="mt-3 leading-relaxed whitespace-pre-line text-gray-700">{r.body}</p>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
        {list.length > limit && <Button type="button" variant="outline" className="mt-2" onClick={() => setLimit(limit + STEP)}>আরও {formatNumber(Math.min(STEP, list.length - limit))}টি দেখুন</Button>}
      </div>
    </div>
  );
}
