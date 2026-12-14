"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useState } from "react";
import { startingPrice, type HeroSlide } from "@/data/hero-slides";
import { cn } from "@/lib/utils/cn";
import { formatNumber, formatPrice } from "@/lib/utils/format";
import { HeroMotion } from "./HeroMotion";

const DURATION = 6500;
const ease = [0.22, 1, 0.36, 1] as const;

function Slide({ slide, animate, priority }: { slide: HeroSlide; animate: boolean; priority: boolean }) {
  const reduce = useReducedMotion() || !animate;
  const from = startingPrice(slide.categoryId);
  const rise = (delay: number) =>
    reduce ? {} : { initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -10 }, transition: { duration: 0.6, delay, ease } };

  return (
    <div className="grid items-center gap-8 py-8 sm:py-10 lg:min-h-[500px] lg:grid-cols-[1.05fr_1fr] lg:gap-12 lg:py-0">
      {/* Copy */}
      <div className="order-2 lg:order-1">
        <motion.p {...rise(0.05)} className="text-sm font-semibold" style={{ color: slide.palette.accent }}>
          {slide.eyebrow}
        </motion.p>
        <motion.h2 {...rise(0.12)} className="text-ink mt-2 text-[34px] leading-[1.15] font-semibold tracking-tight sm:text-5xl lg:text-[56px]">
          {slide.title}
        </motion.h2>
        <motion.p {...rise(0.2)} className="text-muted mt-4 max-w-md text-lg sm:text-xl">
          {slide.subtitle}
        </motion.p>
        <motion.div {...rise(0.28)} className="mt-7 flex flex-wrap items-center gap-4">
          <Link href={slide.href} className="bg-cta hover:bg-cta-hover inline-flex h-12 items-center gap-2 rounded-xl px-6 text-base font-medium text-white transition-colors">
            {slide.cta} <ArrowRight className="h-4 w-4" />
          </Link>
          {from > 0 && (
            <span className="text-ink text-base">
              <span className="text-muted">শুরু মাত্র </span>
              <strong className="font-semibold">{formatPrice(from)}</strong>
            </span>
          )}
        </motion.div>
      </div>

      {/* Product composition with line-art motion behind it */}
      <div className="relative order-1 mx-auto aspect-[5/4] w-full max-w-[520px] lg:order-2">
        <HeroMotion kind={slide.motion} color={slide.palette.accent} />
        <motion.div
          className="absolute top-[4%] right-[4%] h-[86%] w-[62%] overflow-hidden rounded-2xl bg-white"
          {...(reduce ? {} : { initial: { opacity: 0, scale: 0.94 }, animate: { opacity: 1, scale: 1 }, exit: { opacity: 0, scale: 0.97 }, transition: { duration: 0.8, ease } })}
        >
          <motion.div
            className="absolute inset-0"
            initial={false}
            animate={reduce ? undefined : { scale: [1, 1.06] }}
            transition={{ duration: DURATION / 1000, ease: "linear" }}
          >
            <Image src={slide.images[0]} alt="" fill priority={priority} sizes="(min-width: 1024px) 330px, 60vw" className="object-cover" />
          </motion.div>
        </motion.div>
        <motion.div
          className="absolute bottom-[2%] left-[2%] h-[52%] w-[38%] overflow-hidden rounded-2xl border-4 bg-white"
          style={{ borderColor: slide.palette.bg }}
          {...(reduce ? {} : { initial: { opacity: 0, x: -24 }, animate: { opacity: 1, x: 0, y: [0, -8, 0] }, exit: { opacity: 0 }, transition: { opacity: { duration: 0.6, delay: 0.25 }, x: { duration: 0.7, delay: 0.25, ease }, y: { duration: 4, repeat: Infinity, ease: "easeInOut", delay: 1 } } })}
        >
          <Image src={slide.images[1]} alt="" fill sizes="(min-width: 1024px) 200px, 36vw" className="object-cover" />
        </motion.div>
      </div>
    </div>
  );
}

export function HeroSlider({ slides }: { slides: HeroSlide[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = slides.length;
  const go = (i: number) => setIndex(((i % count) + count) % count);
  const slide = slides[index];

  useEffect(() => {
    if (paused || count < 2) return;
    const t = setTimeout(() => setIndex((i) => (i + 1) % count), DURATION);
    return () => clearTimeout(t);
  }, [index, paused, count]);

  return (
    <section aria-roledescription="carousel" aria-label="অফার ব্যানার" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <motion.div className="relative overflow-hidden" initial={false} animate={{ backgroundColor: slide.palette.bg }} transition={{ duration: 0.8 }}>
        <motion.div
          className="mx-auto max-w-7xl px-4 sm:px-6"
          drag={count > 1 ? "x" : false}
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.15}
          onDragEnd={(_, info) => {
            if (info.offset.x < -60) go(index + 1);
            else if (info.offset.x > 60) go(index - 1);
          }}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={slide.id} aria-roledescription="slide" aria-label={`${formatNumber(index + 1)} / ${formatNumber(count)}`}>
              <Slide slide={slide} animate priority={index === 0} />
            </motion.div>
          </AnimatePresence>
        </motion.div>

        {count > 1 && (
          <>
            <button type="button" aria-label="আগের অফার" onClick={() => go(index - 1)} className="text-ink absolute top-1/2 left-4 z-10 hidden h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/80 backdrop-blur transition hover:bg-white xl:grid">
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button type="button" aria-label="পরের অফার" onClick={() => go(index + 1)} className="text-ink absolute top-1/2 right-4 z-10 hidden h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/80 backdrop-blur transition hover:bg-white xl:grid">
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}
      </motion.div>

      {count > 1 && (
        <div className="flex justify-center gap-2 pt-4">
          {slides.map((s, i) => (
            <button
              key={s.id}
              type="button"
              aria-label={`স্লাইড ${formatNumber(i + 1)}`}
              aria-current={index === i}
              onClick={() => go(i)}
              className={cn("relative h-1.5 overflow-hidden rounded-full bg-black/15 transition-all", index === i ? "w-10" : "w-4 hover:bg-black/25", paused && "review-paused")}
            >
              {index === i && (
                <span
                  key={index}
                  className="review-progress bg-ink absolute inset-0 rounded-full"
                  style={{ animationDuration: `${DURATION}ms` }}
                />
              )}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}

/** Static first slide, the prerendered fallback. */
export function HeroStatic({ slides }: { slides: HeroSlide[] }) {
  return (
    <section aria-label="অফার ব্যানার">
      <div style={{ backgroundColor: slides[0].palette.bg }}>
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <Slide slide={slides[0]} animate={false} priority />
        </div>
      </div>
      <div className="h-[22px]" />
    </section>
  );
}
