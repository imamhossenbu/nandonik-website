"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from "framer-motion";
import { ArrowRight, ArrowUpRight, ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { useRef, useState } from "react";
import { startingPrice, type HeroSlide } from "@/data/hero-slides";
import { formatNumber, formatPrice } from "@/lib/utils/format";
import { HeroParticles } from "./HeroParticles";

const DURATION = 7000;

/** Which slide a scroll position through the pinned hero shows (each slide gets an equal share). */
export function slideAt(progress: number, count: number): number {
  return Math.min(count - 1, Math.max(0, Math.floor(progress * count)));
}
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

function Stage({ slide, animate, priority, mx, my, local }: { slide: HeroSlide; animate: boolean; priority: boolean; mx?: MotionValue<number>; my?: MotionValue<number>; local?: MotionValue<number> }) {
  const reduce = useReducedMotion();
  const live = animate && !reduce;
  const zero = useMotionValue(0);
  const sx = useSpring(mx ?? zero, { stiffness: 80, damping: 18 });
  const sy = useSpring(my ?? zero, { stiffness: 80, damping: 18 });
  const rotY = useTransform(sx, [-1, 1], [-9, 9]);
  const rotX = useTransform(sy, [-1, 1], [7, -7]);
  const lp = local ?? zero;
  // Scroll inside a slide drifts the big word sideways and lifts the product a little.
  const wordX = useTransform([sx, lp] as MotionValue<number>[], ([a, b]: number[]) => a * -30 - b * 180);
  const lift = useTransform(lp, [0, 1], [24, -24]);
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

      <div className="relative mx-auto grid h-full max-w-7xl items-center gap-6 px-5 pt-6 pb-36 sm:px-8 lg:grid-cols-[1.1fr_1fr] lg:gap-10 lg:pt-0 lg:pb-24">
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
        <motion.div style={{ y: lift }} className="relative order-1 mx-auto w-[58%] max-w-[380px] [perspective:1200px] sm:w-[44%] lg:order-2 lg:w-[74%]">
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
        </motion.div>
      </div>
    </>
  );
}

export function HeroSlider({ slides }: { slides: HeroSlide[] }) {
  const [index, setIndex] = useState(0);
  const track = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const count = slides.length;
  const slide = slides[index];
  const next = slides[(index + 1) % count];

  // The hero stays pinned while the page scrolls through its track; each slide owns an equal stretch of it.
  const { scrollYProgress } = useScroll({ target: track, offset: ["start start", "end end"] });
  useMotionValueEvent(scrollYProgress, "change", (p) => setIndex(slideAt(p, count)));
  const local = useTransform(scrollYProgress, (p) => Math.min(1, Math.max(0, p * count - slideAt(p, count))));
  const hint = useTransform(scrollYProgress, [0, 0.04], [1, 0]);

  const go = (i: number) => {
    const target = ((i % count) + count) % count;
    setIndex(target);
    const el = track.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const span = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + (span * target) / count + 2, behavior: "smooth" });
  };

  return (
    <section
      aria-roledescription="carousel"
      aria-label="অফার ব্যানার"
      onMouseLeave={() => {
        mx.set(0);
        my.set(0);
      }}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        mx.set(((e.clientX - r.left) / r.width) * 2 - 1);
        my.set(((e.clientY - Math.max(r.top, 0)) / window.innerHeight) * 2 - 1);
      }}
    >
      <div ref={track} data-hero-track className="relative" style={{ height: `${count * 100}svh` }}>
        <motion.div
          className="sticky top-16 h-[calc(100svh-4rem)] overflow-hidden md:top-18 md:h-[calc(100svh-4.5rem)]"
          initial={false}
          animate={{ backgroundColor: slide.palette.bg }}
          transition={{ duration: 0.9 }}
        >
          <HeroParticles key={slide.motion} kind={slide.motion} color={slide.palette.accent} />

          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={slide.id} className="absolute inset-0" aria-roledescription="slide" aria-label={`${formatNumber(index + 1)} / ${formatNumber(count)}`}>
              <Stage slide={slide} animate priority={index === 0} mx={mx} my={my} local={local} />
            </motion.div>
          </AnimatePresence>

          {/* Scroll hint on the first screen */}
          <motion.div style={{ opacity: hint }} aria-hidden className="pointer-events-none absolute inset-x-0 bottom-24 z-10 hidden flex-col items-center gap-1 text-xs text-white/60 lg:flex">
            স্ক্রল করুন
            <motion.span animate={{ y: [0, 6, 0] }} transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}>
              <ChevronDown className="h-4 w-4" />
            </motion.span>
          </motion.div>

          {/* Bottom bar: counter + progress, arrows, next-slide preview */}
          {count > 1 && (
            <div className="absolute inset-x-0 bottom-16 z-10 lg:bottom-0">
              <div className="mx-auto flex max-w-7xl items-end justify-between gap-4 px-5 pb-5 sm:px-8 lg:pb-8">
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
                        className="relative h-[3px] w-8 overflow-hidden rounded-full bg-white/20 transition-colors hover:bg-white/35 sm:w-12"
                      >
                        {i < index && <span className="absolute inset-0 bg-white/70" />}
                        {i === index && <motion.span style={{ scaleX: local }} className="absolute inset-0 origin-left bg-white" />}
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
      </div>
    </section>
  );
}

/** Static first slide, the prerendered fallback. */
export function HeroStatic({ slides }: { slides: HeroSlide[] }) {
  return (
    <section aria-label="অফার ব্যানার">
      <div className="relative h-[calc(100svh-4rem)] overflow-hidden md:h-[calc(100svh-4.5rem)]" style={{ backgroundColor: slides[0].palette.bg }}>
        <Stage slide={slides[0]} animate={false} priority />
      </div>
    </section>
  );
}
