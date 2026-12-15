"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, Quote, Star } from "lucide-react";
import { useState } from "react";
import { useShop } from "@/lib/shop-data";
import type { Review } from "@/data/reviews";
import { DEFAULTS, type SiteContent } from "@/lib/content/defaults";
import { cn } from "@/lib/utils/cn";


function Stars({ rating, className }: { rating: number; className?: string }) {
  return (
    <span
      role="img"
      aria-label={`${rating} এর মধ্যে 5 স্টার`}
      className={cn("flex gap-0.5", className)}
    >
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          aria-hidden
          className={cn(
            "h-4 w-4",
            i <= rating ? "fill-gold text-gold" : "fill-white/15 text-white/15",
          )}
        />
      ))}
    </span>
  );
}

function Avatar({ name, className }: { name: string; className?: string }) {
  return (
    <span
      className={cn(
        "grid shrink-0 place-items-center rounded-full font-bold",
        className,
      )}
    >
      {name.charAt(0)}
    </span>
  );
}

/** Compact card for the scrolling wall. */
function WallCard({
  r,
  as: Tag = "article",
}: {
  r: Review;
  as?: "article" | "div";
}) {
  const { products } = useShop();
  const img = products.find((p) => p.slug === r.productSlug)?.images[0];
  return (
    <Tag className="rounded-xl bg-white p-4 text-left text-navy shadow-soft">
      <div className="flex items-center justify-between gap-2">
        <span
          className="flex gap-0.5"
          aria-label={`${r.rating} এর মধ্যে 5 স্টার`}
          role="img"
        >
          {[1, 2, 3, 4, 5].map((i) => (
            <Star
              key={i}
              aria-hidden
              className={cn(
                "h-3.5 w-3.5",
                i <= r.rating
                  ? "fill-gold text-gold"
                  : "fill-gray-200 text-gray-200",
              )}
            />
          ))}
        </span>
        <Quote aria-hidden className="h-5 w-5 text-gold/40" />
      </div>
      <p className="mt-2 text-sm leading-relaxed text-gray-700">{r.text}</p>
      <div className="mt-3 flex items-center gap-2.5">
        {img ? (
          <span className="relative h-8 w-8 shrink-0 overflow-hidden rounded-lg bg-sky/40">
            <Image
              src={img}
              alt=""
              fill
              sizes="32px"
              className="object-cover"
            />
          </span>
        ) : (
          <Avatar
            name={r.name}
            className="bg-navy h-8 w-8 text-xs text-gold-light"
          />
        )}
        <div className="min-w-0 leading-tight">
          <p className="truncate text-xs font-semibold">{r.name}</p>
          <p className="truncate text-xs text-gray-600">
            {r.district} · {r.productName}
          </p>
        </div>
      </div>
    </Tag>
  );
}

/**
 * A column that loops forever: one copy of the sequence, then the same again hidden from assistive tech.
 * Short lists are doubled inside each copy so a copy is always taller than the wall (no gap at the loop).
 */
function LoopColumn({
  items,
  className,
  exposed,
}: {
  items: Review[];
  className: string;
  exposed: boolean;
}) {
  const seq = items.length < 4 ? [...items, ...items] : items;
  return (
    <div className={cn("flex flex-col gap-4", className)}>
      <div className="flex flex-col gap-4">
        {seq.map((r, i) =>
          exposed && i < items.length ? (
            <WallCard key={`${r.id}-${i}`} r={r} />
          ) : (
            <div key={`${r.id}-${i}`} aria-hidden>
              <WallCard r={r} as="div" />
            </div>
          ),
        )}
      </div>
      <div aria-hidden className="flex flex-col gap-4">
        {seq.map((r, i) => (
          <WallCard key={`${r.id}-${i}`} r={r} as="div" />
        ))}
      </div>
    </div>
  );
}

/** Fewer than this and the moving wall would only repeat itself. */
const WALL_FROM = 5;

/** Nothing to show, nothing on the page. */
export function CustomerReviews(props: { reviews: Review[]; content?: SiteContent["reviews"] }) {
  return props.reviews.length > 0 ? <Wall {...props} /> : null;
}

function Wall({ reviews, content: c = DEFAULTS.reviews }: { reviews: Review[]; content?: SiteContent["reviews"] }) {
  const { products } = useShop();
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const hasSamples = reviews.some((r) => r.sample);
  const many = reviews.length > 1;
  const wall = reviews.length >= WALL_FROM;
  const r = reviews[index] ?? reviews[0];
  const img = products.find((p) => p.slug === r.productSlug)?.images[0];
  const go = (d: number) =>
    setIndex((i) => (i + d + reviews.length) % reviews.length);
  const colA = reviews.filter((_, i) => i % 2 === 0);
  const colB = reviews.filter((_, i) => i % 2 === 1);

  return (
    <section className="bg-navy relative overflow-hidden rounded-2xl px-5 py-10 text-white sm:px-10 sm:py-14 lg:py-0">

      <div className={cn("relative grid items-center gap-10", wall ? "lg:grid-cols-[1fr_1.05fr]" : "mx-auto max-w-3xl")}>
        {/* Spotlight */}
        <div
          className={cn("lg:py-14", paused && "review-paused")}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
        >
          {c.kicker && <span className="text-gold-light font-latin inline-flex rounded-full bg-white/10 px-3.5 py-1 text-xs font-semibold tracking-widest ring-1 ring-gold/40">
            {c.kicker}
          </span>}
          <h2 className="mt-4 text-3xl font-bold sm:text-4xl">
            {c.title}
          </h2>
          {c.subtitle && <p className="mt-2 text-white/80">{c.subtitle}</p>}
          {hasSamples && (
            <p className="mt-1 text-xs text-white/60">
              নমুনা রিভিউ — আসল গ্রাহকদের রিভিউ যোগ হলে এখানে দেখানো হবে।
            </p>
          )}

          <motion.div
            layout
            transition={{
              layout: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
            }}
            data-testid="review-spotlight"
            aria-live="polite"
            className="relative mt-7 rounded-2xl bg-white/[0.06] p-6 ring-1 ring-white/10 backdrop-blur sm:p-8"
          >
            <Quote
              aria-hidden
              className="text-gold absolute -top-5 left-6 h-10 w-10 rounded-full bg-navy p-2 ring-1 ring-gold/40"
            />
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={r.id}
                layout="position"
                initial={
                  reduce ? false : { opacity: 0, y: 14, filter: "blur(4px)" }
                }
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={
                  reduce
                    ? { opacity: 0 }
                    : { opacity: 0, y: -10, filter: "blur(4px)" }
                }
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              >
                <Stars rating={r.rating} />
                <p className="mt-4 text-lg leading-relaxed text-white/90 sm:text-xl">
                  “{r.text}”
                </p>
                <div className="mt-6 flex items-center gap-3">
                  <Avatar
                    name={r.name}
                    className="bg-gold h-11 w-11 text-navy-dark"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{r.name}</p>
                    <p className="text-sm text-white/80">{r.district}</p>
                  </div>
                  {img && <Link
                    href={`/product/${r.productSlug}`}
                    className="group flex items-center gap-2 rounded-xl bg-white/10 p-1.5 pr-3 ring-1 ring-white/10 transition hover:bg-white/15"
                  >
                    <span className="relative h-9 w-9 overflow-hidden rounded-xl bg-white">
                        <Image
                          src={img}
                          alt=""
                          fill
                          sizes="36px"
                          className="object-cover"
                        />
                    </span>
                    <span className="hidden max-w-[9rem] truncate text-xs text-white/80 group-hover:text-white sm:block">
                      {r.productName}
                    </span>
                  </Link>}
                </div>
              </motion.div>
            </AnimatePresence>
            {many && <div className="mt-6 h-0.5 overflow-hidden rounded-full bg-white/10">
              <div
                key={`${r.id}-bar`}
                onAnimationEnd={() => go(1)}
                className="review-progress bg-gold h-full"
              />
            </div>}
          </motion.div>

          {many && <div className="mt-5 flex items-center justify-between gap-3">
            <div className="flex flex-wrap -space-x-2">
              {reviews.map((x, i) => (
                <button
                  key={x.id}
                  type="button"
                  aria-label={`রিভিউ ${i + 1}: ${x.name}`}
                  aria-pressed={i === index}
                  onClick={() => setIndex(i)}
                  className={cn(
                    "grid h-9 w-9 place-items-center rounded-full text-xs font-bold ring-2 ring-navy transition-all",
                    i === index
                      ? "bg-gold text-navy-dark z-10 scale-110"
                      : "bg-white/15 text-white/80 hover:bg-white/25",
                  )}
                >
                  {x.name.charAt(0)}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                aria-label="আগের রিভিউ"
                onClick={() => go(-1)}
                className="grid h-10 w-10 place-items-center rounded-full ring-1 ring-white/25 transition hover:bg-white hover:text-navy"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                aria-label="পরের রিভিউ"
                onClick={() => go(1)}
                className="grid h-10 w-10 place-items-center rounded-full ring-1 ring-white/25 transition hover:bg-white hover:text-navy"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </div>}
        </div>

        {wall && <>
        {/* Wall: two columns drifting in opposite directions (lg), one sideways row on smaller screens. */}
        <div className="marquee-pause relative hidden h-[580px] grid-cols-2 gap-4 overflow-hidden [mask-image:linear-gradient(to_bottom,transparent,black_14%,black_86%,transparent)] lg:grid">
          <LoopColumn items={colA} exposed className="marquee-up" />
          <LoopColumn items={colB} exposed className="marquee-down" />
        </div>
        <div
          aria-hidden
          className="marquee-pause -mx-5 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)] sm:-mx-10 lg:hidden"
        >
          <div className="marquee-x flex w-max gap-4 px-5">
            {[...reviews, ...reviews].map((x, i) => (
              <div key={`${x.id}-${i}`} className="w-72 shrink-0">
                <WallCard r={x} as="div" />
              </div>
            ))}
          </div>
        </div>
        </>}
      </div>
    </section>
  );
}
