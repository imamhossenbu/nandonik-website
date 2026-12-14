"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { BadgeCheck, Quote, Star } from "lucide-react";
import { SectionHeading } from "@/components/home/SectionHeading";
import { cn } from "@/lib/utils/cn";
import type { Review } from "@/data/reviews";

function Stars({ rating }: { rating: number }) {
  return (
    <span role="img" aria-label={`${rating} এর মধ্যে 5 স্টার`} className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} className={cn("h-4 w-4", i <= rating ? "fill-gold text-gold" : "fill-gray-200 text-gray-200")} />
      ))}
    </span>
  );
}

export function CustomerReviews({ reviews }: { reviews: Review[] }) {
  const reduce = useReducedMotion();
  const hasSamples = reviews.some((r) => r.sample);

  return (
    <section>
      <SectionHeading title="গ্রাহকদের মতামত" subtitle="যাঁরা কিনেছেন, তাঁরা কী বলছেন" />
      {hasSamples && <p className="-mt-3 mb-5 text-xs text-gray-400 sm:-mt-5">নমুনা রিভিউ — আসল গ্রাহকদের রিভিউ যোগ হলে এখানে দেখানো হবে।</p>}
      <div className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-3">
        {reviews.map((r, i) => (
          <motion.article
            key={r.id}
            initial={reduce ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.45, delay: (i % 3) * 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex w-[82%] shrink-0 snap-start flex-col rounded-3xl bg-white p-5 ring-1 ring-navy/8 transition hover:-translate-y-1 hover:shadow-soft sm:w-auto sm:p-6"
          >
            <Quote aria-hidden className="text-gold/25 absolute top-5 right-5 h-9 w-9" />
            <Stars rating={r.rating} />
            <p className="mt-3 flex-1 leading-relaxed text-gray-700">“{r.text}”</p>
            <div className="mt-5 flex items-center gap-3 border-t border-dashed border-navy/10 pt-4">
              <span className="bg-navy text-gold-light grid h-10 w-10 shrink-0 place-items-center rounded-full text-sm font-bold">{r.name.charAt(0)}</span>
              <div className="min-w-0">
                <p className="text-navy flex items-center gap-1 text-sm font-semibold">
                  {r.name}
                  {!r.sample && <BadgeCheck aria-label="যাচাইকৃত ক্রেতা" className="h-4 w-4 text-emerald-600" />}
                </p>
                <p className="truncate text-xs text-gray-500">
                  {r.district} ·{" "}
                  <Link href={`/product/${r.productSlug}`} className="hover:text-navy underline-offset-2 hover:underline">
                    {r.productName}
                  </Link>
                </p>
              </div>
            </div>
          </motion.article>
        ))}
      </div>
    </section>
  );
}
