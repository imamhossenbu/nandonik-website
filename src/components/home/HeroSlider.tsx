"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform, type MotionValue } from "framer-motion";
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useState } from "react";
import { startingPrice, type HeroSlide } from "@/data/hero-slides";
import { cn } from "@/lib/utils/cn";
import { formatNumber, formatPrice } from "@/lib/utils/format";
import { HeroParticles } from "./HeroParticles";

const DURATION = 7000;
const ease = [0.22, 1, 0.36, 1] as const;
const pad = (n: number) => String(n).padStart(2, "0");

/** Headline that rises word by word from behind a mask. */
function Headline({ text, animate }: { text: string; animate: boolean }) {
  const words = text.split(" ");
  return (
    <h2 aria-label={text} className="text-[38px] leading-[1.12] font-semibold tracking-tight text-white sm:text-6xl lg:text-[68px]">
      {words.map((w, i) => (
        <span key={i}>
          <span className="inline-block overflow-hidden pb-[0.12em] align-top">
            <motion.span
              className="inline-block"
              initial={animate ? { y: "110%" } : false}
              animate={{ y: 0 }}
              exit={animate ? { y: "-110%", transition: { duration: 0.35, ease } } : undefined}
              transition={{ duration: 0.8, delay: 0.15 + i * 0.08, ease }}
            >
              {w}
            </motion.span>
          </span>
          {i < words.length - 1 ? " " : ""}
        </span>
      ))}
    </h2>
  );
}

function Stage({ slide, animate, priority, mx, my }: { slide: HeroSlide; animate: boolean; priority: boolean; mx?: MotionValue<number>; my?: MotionValue<number> }) {
  const reduce = useReducedMotion();
  const live = animate && !reduce;
  const zero = useMotionValue(0);
  const sx = useSpring(mx ?? zero, { stiffness: 80, damping: 18 });
  const sy = useSpring(my ?? zero, { stiffness: 80, damping: 18 });
  const rotY = useTransform(sx, [-1, 1], [-9, 9]);
  const rotX = useTransform(sy, [-1, 1], [7, -7]);
  const wordX = useTransform(sx, [-1, 1], [30, -30]);
  const chipX = useTransform(sx, [-1, 1], [-14, 14]);
  const from = startingPrice(slide.categoryId);
  const fade = (delay: number) => (live ? { initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, transition: { duration: 0.25 } }, transition: { duration: 0.7, delay, ease } } : {});

  return (
    <>
      {/* Glow behind the product */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute top-[8%] right-[-10%] h-[90%] w-[75%] lg:top-[-10%] lg:right-[-5%] lg:w-[60%]"
        style={{ background: `radial-gradient(closest-side, ${slide.palette.soft}, transparent)` }}
        {...(live ? { initial: { opacity: 0, scale: 0.8 }, animate: { opacity: 0.9, scale: 1 }, exit: { opacity: 0, transition: { duration: 0.3 } }, transition: { duration: 1.2, ease } } : { style: { background: `radial-gradient(closest-side, ${slide.palette.soft}, transparent)`, opacity: 0.9 } })}
      />

      {/* Giant outlined word */}
      <motion.p
        aria-hidden
        style={{ x: wordX, WebkitTextStroke: "1px rgba(255,255,255,0.16)" }}
        className="font-latin pointer-events-none absolute -bottom-[0.18em] left-[-0.04em] text-[26vw] leading-none font-bold whitespace-nowrap text-transparent select-none lg:text-[19vw]"
        {...(live ? { initial: { opacity: 0, y: 60 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -30, transition: { duration: 0.3 } }, transition: { duration: 1.1, ease } } : {})}
      >
        {slide.word}
      </motion.p>

      <div className="relative mx-auto grid h-full max-w-7xl items-center gap-6 px-5 pt-8 pb-28 sm:px-8 lg:grid-cols-[1.1fr_1fr] lg:gap-10 lg:pt-0 lg:pb-24">
        {/* Copy */}
        <div className="order-2 lg:order-1">
          <motion.p {...fade(0.05)} className="flex items-center gap-3 text-sm font-medium tracking-wide" style={{ color: slide.palette.accent }}>
            <span className="h-px w-10" style={{ backgroundColor: slide.palette.accent }} />
            {slide.eyebrow}
          </motion.p>
          <div className="mt-4">
            <Headline text={slide.title} animate={live} />
          </div>
          <motion.p {...fade(0.45)} className="mt-5 max-w-md text-lg text-white/75 sm:text-xl">
            {slide.subtitle}
          </motion.p>
          <motion.div {...fade(0.6)} className="mt-8 flex flex-wrap items-center gap-5">
            <Link href={slide.href} className="group text-ink inline-flex h-13 items-center gap-2 rounded-xl bg-white px-7 text-base font-medium transition hover:bg-white/90">
              {slide.cta}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
            {from > 0 && (
              <span className="text-base text-white/70">
                শুরু মাত্র <strong className="font-semibold text-white">{formatPrice(from)}</strong>
              </span>
            )}
          </motion.div>
        </div>

        {/* Product, tilting with the pointer */}
        <div className="relative order-1 mx-auto w-[62%] max-w-[400px] [perspective:1200px] sm:w-[48%] lg:order-2 lg:w-[78%]">
          <motion.div
            style={{ rotateY: rotY, rotateX: rotX }}
            className="relative aspect-[4/5] overflow-hidden rounded-t-[999px] rounded-b-2xl bg-black/20 ring-1 ring-white/15"
            {...(live ? { initial: { opacity: 0, y: 40, scale: 0.94 }, animate: { opacity: 1, y: 0, scale: 1 }, exit: { opacity: 0, scale: 0.97, transition: { duration: 0.3 } }, transition: { duration: 1, delay: 0.1, ease } } : {})}
          >
            <motion.div className="absolute inset-0" animate={live ? { scale: [1.12, 1] } : undefined} transition={{ duration: DURATION / 1000, ease: "linear" }}>
              <Image src={slide.images[0]} alt="" fill priority={priority} sizes="(min-width: 1024px) 400px, 62vw" className="object-cover" />
            </motion.div>
            <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" />
          </motion.div>

          {/* Floating second photo */}
          <motion.div
            style={{ x: chipX }}
            className="absolute bottom-[8%] -left-[22%] flex items-center gap-3 rounded-2xl border border-white/15 bg-white/10 p-2 pr-4 backdrop-blur-md"
            {...(live ? { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: [0, -8, 0] }, exit: { opacity: 0, transition: { duration: 0.25 } }, transition: { opacity: { duration: 0.6, delay: 0.7 }, y: { duration: 4.5, repeat: Infinity, ease: "easeInOut", delay: 1.2 } } } : {})}
          >
            <span className="relative h-14 w-14 overflow-hidden rounded-xl sm:h-16 sm:w-16">
              <Image src={slide.images[1]} alt="" fill sizes="64px" className="object-cover" />
            </span>
            <span className="hidden text-sm leading-tight text-white sm:block">
              নতুন কালেকশন
              <span className="block text-xs text-white/65">এখন স্টকে আছে</span>
            </span>
          </motion.div>
        </div>
      </div>
    </>
  );
}

export function HeroSlider({ slides }: { slides: HeroSlide[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const count = slides.length;
  const go = (i: number) => setIndex(((i % count) + count) % count);
  const slide = slides[index];
  const next = slides[(index + 1) % count];

  useEffect(() => {
    if (paused || count < 2) return;
    const t = setTimeout(() => setIndex((i) => (i + 1) % count), DURATION);
    return () => clearTimeout(t);
  }, [index, paused, count]);

  return (
    <section
      aria-roledescription="carousel"
      aria-label="অফার ব্যানার"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => {
        setPaused(false);
        mx.set(0);
        my.set(0);
      }}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        mx.set(((e.clientX - r.left) / r.width) * 2 - 1);
        my.set(((e.clientY - r.top) / r.height) * 2 - 1);
      }}
    >
      <motion.div
        className="relative h-[640px] overflow-hidden sm:h-[700px] lg:h-[640px]"
        initial={false}
        animate={{ backgroundColor: slide.palette.bg }}
        transition={{ duration: 0.9 }}
      >
        <HeroParticles key={slide.motion} kind={slide.motion} color={slide.palette.accent} />

        <motion.div
          className="absolute inset-0"
          drag={count > 1 ? "x" : false}
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.12}
          onDragEnd={(_, info) => {
            if (info.offset.x < -60) go(index + 1);
            else if (info.offset.x > 60) go(index - 1);
          }}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={slide.id} className="absolute inset-0" aria-roledescription="slide" aria-label={`${formatNumber(index + 1)} / ${formatNumber(count)}`}>
              <Stage slide={slide} animate priority={index === 0} mx={mx} my={my} />
            </motion.div>
          </AnimatePresence>
        </motion.div>

        {/* Bottom bar: counter + progress, arrows, next-slide preview */}
        {count > 1 && (
          <div className="absolute inset-x-0 bottom-0 z-10">
            <div className="mx-auto flex max-w-7xl items-end justify-between gap-4 px-5 pb-6 sm:px-8 lg:pb-8">
              <div className="flex items-center gap-5">
                <p data-testid="hero-counter" className="font-latin flex items-baseline text-white tabular-nums">
                  <span className="text-3xl font-semibold">{pad(index + 1)}</span>
                  <span className="text-sm text-white/50">/{pad(count)}</span>
                </p>
                <div className="flex gap-1.5">
                  {slides.map((s, i) => (
                    <button
                      key={s.id}
                      type="button"
                      aria-label={`স্লাইড ${formatNumber(i + 1)}`}
                      aria-current={index === i}
                      onClick={() => go(i)}
                      className={cn("relative h-[3px] w-8 overflow-hidden rounded-full bg-white/20 transition-colors hover:bg-white/35 sm:w-12", paused && "review-paused")}
                    >
                      {i < index && <span className="absolute inset-0 bg-white/70" />}
                      {i === index && <span key={index} className="review-progress absolute inset-0 bg-white" style={{ animationDuration: `${DURATION}ms` }} />}
                    </button>
                  ))}
                </div>
                <div className="hidden gap-2 sm:flex">
                  <button type="button" aria-label="আগের অফার" onClick={() => go(index - 1)} className="grid h-10 w-10 place-items-center rounded-full border border-white/25 text-white transition hover:bg-white hover:text-black">
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button type="button" aria-label="পরের অফার" onClick={() => go(index + 1)} className="grid h-10 w-10 place-items-center rounded-full border border-white/25 text-white transition hover:bg-white hover:text-black">
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={() => go(index + 1)}
                aria-label={`পরের: ${next.eyebrow} — ${next.title}`}
                className="group hidden items-center gap-3 rounded-2xl border border-white/15 bg-white/5 p-2 pr-4 text-left backdrop-blur-md transition hover:bg-white/10 md:flex"
              >
                <span className="relative h-14 w-14 overflow-hidden rounded-xl">
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.span key={next.id} className="absolute inset-0" initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "-100%" }} transition={{ duration: 0.5, ease }}>
                      <Image src={next.images[0]} alt="" fill sizes="56px" className="object-cover" />
                    </motion.span>
                  </AnimatePresence>
                </span>
                <span className="max-w-[180px] text-sm leading-snug text-white">
                  <span className="block text-xs text-white/55">পরের স্লাইড</span>
                  <span className="line-clamp-1">{next.eyebrow}</span>
                </span>
                <ArrowUpRight className="h-4 w-4 text-white/70 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </button>
            </div>
          </div>
        )}
      </motion.div>
    </section>
  );
}

/** Static first slide, the prerendered fallback. */
export function HeroStatic({ slides }: { slides: HeroSlide[] }) {
  return (
    <section aria-label="অফার ব্যানার">
      <div className="relative h-[640px] overflow-hidden sm:h-[700px] lg:h-[640px]" style={{ backgroundColor: slides[0].palette.bg }}>
        <Stage slide={slides[0]} animate={false} priority />
      </div>
    </section>
  );
}
