"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from "framer-motion";
import { ArrowRight, ArrowUpRight, ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { useRef, useState } from "react";
import { startingPrice, type HeroSlide } from "@/data/hero-slides";
import { formatNumber, formatPrice } from "@/lib/utils/format";
import { HeroParticles } from "./HeroParticles";

const ease = [0.22, 1, 0.36, 1] as const;
const pad = (n: number) => String(n).padStart(2, "0");
/** Scroll per slide, in svh, after the one screen the hero is pinned for. */
const PER_SLIDE = 70;

/** Which slide a scroll position through the pinned hero shows (each slide gets an equal share). */
export function slideAt(progress: number, count: number): number {
  return Math.min(count - 1, Math.max(0, Math.floor(progress * count)));
}

/**
 * Collage slots (percent of the collage box) with where each photo flies in from, how far it drifts up
 * as the slide is scrolled away, and its depth for pointer parallax.
 */
const SLOTS = [
  { left: 27, top: 8, w: 44, r: -2, from: { x: 0, y: 340, r: 8 }, drift: 260, depth: 26 },
  { left: 2, top: 4, w: 27, r: -7, from: { x: -420, y: -60, r: -24 }, drift: 420, depth: 14 },
  { left: 71, top: 40, w: 27, r: 6, from: { x: 420, y: 120, r: 22 }, drift: 360, depth: 18 },
  { left: 8, top: 52, w: 24, r: 4, from: { x: -260, y: 380, r: 16 }, drift: 520, depth: 10 },
];

function FlyImage({ src, slot, i, live, priority, local, sx, sy }: { src: string; slot: (typeof SLOTS)[number]; i: number; live: boolean; priority: boolean; local: MotionValue<number>; sx: MotionValue<number>; sy: MotionValue<number> }) {
  // Scroll-linked: drifts up at its own speed and fades as the slide is scrolled past.
  // Holds still while the slide is read, then lifts away faster towards the next slide.
  const y = useTransform(local, [0, 0.55, 1], [0, -slot.drift * 0.12, -slot.drift]);
  const fade = useTransform(local, [0, 0.75, 1], [1, 1, 0]);
  const px = useTransform(sx, [-1, 1], [slot.depth, -slot.depth]);
  const py = useTransform(sy, [-1, 1], [slot.depth * 0.6, -slot.depth * 0.6]);
  return (
    <motion.div className="absolute" style={{ left: `${slot.left}%`, top: `${slot.top}%`, width: `${slot.w}%`, zIndex: i === 0 ? 2 : 1, y, opacity: fade }}>
      <motion.div style={{ x: px, y: py }}>
        <motion.div
          initial={live ? { x: slot.from.x, y: slot.from.y, rotate: slot.from.r, opacity: 0, scale: 0.8 } : false}
          animate={{ x: 0, y: 0, rotate: slot.r, opacity: 1, scale: 1 }}
          exit={live ? { opacity: 0, y: -40, transition: { duration: 0.3 } } : undefined}
          transition={{ type: "spring", stiffness: 55, damping: 16, mass: 1, delay: 0.08 + i * 0.09 }}
          className="relative aspect-[4/5] overflow-hidden rounded-2xl shadow-[0_30px_60px_-20px_rgba(0,0,0,0.6)] ring-1 ring-white/10"
        >
          <Image src={src} alt="" fill priority={priority && i === 0} sizes={i === 0 ? "(min-width: 1024px) 300px, 45vw" : "(min-width: 1024px) 180px, 28vw"} className="object-cover" />
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

/** Headline that rises word by word from behind a mask. */
function Headline({ text, live }: { text: string; live: boolean }) {
  const words = text.split(" ");
  return (
    <h2 aria-label={text} className="text-[36px] leading-[1.12] font-semibold tracking-tight text-white sm:text-6xl lg:text-[66px]">
      {words.map((w, i) => (
        <span key={i}>
          <span className="inline-block overflow-hidden pb-[0.12em] align-top">
            <motion.span
              className="inline-block"
              initial={live ? { y: "110%" } : false}
              animate={{ y: 0 }}
              exit={live ? { y: "-110%", transition: { duration: 0.3, ease } } : undefined}
              transition={{ duration: 0.8, delay: 0.1 + i * 0.07, ease }}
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
  const sx = useSpring(mx ?? zero, { stiffness: 70, damping: 18 });
  const sy = useSpring(my ?? zero, { stiffness: 70, damping: 18 });
  const lp = local ?? zero;
  const wordX = useTransform(lp, [0, 1], [0, -220]);
  const copyY = useTransform(lp, [0, 0.55, 1], [0, -8, -60]);
  const from = startingPrice(slide.categoryId);
  const fade = (delay: number) => (live ? { initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, transition: { duration: 0.25 } }, transition: { duration: 0.7, delay, ease } } : {});

  return (
    <>
      {/* Giant outlined word */}
      <motion.p
        aria-hidden
        style={{ x: wordX, WebkitTextStroke: "1px rgba(255,255,255,0.14)" }}
        className="font-latin pointer-events-none absolute -bottom-[0.16em] left-[-0.04em] text-[26vw] leading-none font-bold whitespace-nowrap text-transparent select-none lg:text-[18vw]"
        {...(live ? { initial: { opacity: 0, y: 60 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, transition: { duration: 0.3 } }, transition: { duration: 1.1, ease } } : {})}
      >
        {slide.word}
      </motion.p>

      <div className="relative mx-auto grid h-full max-w-7xl grid-rows-[1fr_auto] gap-2 px-5 pt-6 pb-36 sm:px-8 lg:grid-cols-[1fr_1.1fr] lg:grid-rows-1 lg:items-center lg:gap-10 lg:pt-0 lg:pb-24">
        {/* Copy */}
        <motion.div style={{ y: copyY }} className="order-2 lg:order-1">
          <motion.p {...fade(0.05)} className="flex items-center gap-3 text-sm font-medium tracking-wide" style={{ color: slide.palette.accent }}>
            <span className="h-px w-10" style={{ backgroundColor: slide.palette.accent }} />
            {slide.eyebrow}
          </motion.p>
          <div className="mt-3 lg:mt-4">
            <Headline text={slide.title} live={live} />
          </div>
          <motion.p {...fade(0.4)} className="mt-4 max-w-md text-base text-white/75 sm:text-xl lg:mt-5">
            {slide.subtitle}
          </motion.p>
          <motion.div {...fade(0.55)} className="mt-6 flex flex-wrap items-center gap-5 lg:mt-8">
            <Link href={slide.href} className="group text-ink inline-flex h-12 items-center gap-2 rounded-xl bg-white px-6 text-base font-medium transition hover:bg-white/90 lg:h-13 lg:px-7">
              {slide.cta}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
            {from > 0 && (
              <span className="text-base text-white/70">
                শুরু মাত্র <strong className="font-semibold text-white">{formatPrice(from)}</strong>
              </span>
            )}
          </motion.div>
        </motion.div>

        {/* Flying collage */}
        <div className="relative order-1 mx-auto aspect-[6/5] w-full max-w-[400px] self-center sm:max-w-[460px] lg:order-2 lg:max-w-[600px]">
          {slide.images.slice(0, SLOTS.length).map((src, i) => (
            <FlyImage key={src} src={src} slot={SLOTS[i]} i={i} live={live} priority={priority} local={lp} sx={sx} sy={sy} />
          ))}
        </div>
      </div>
    </>
  );
}

/** Blurred, darkened copy of the slide's main photo filling the stage. */
function Backdrop({ slide }: { slide: HeroSlide }) {
  return (
    <motion.div className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.9 }}>
      <Image src={slide.images[0]} alt="" fill sizes="40vw" className="scale-125 object-cover blur-2xl" />
      <div className="absolute inset-0" style={{ backgroundColor: slide.palette.bg, opacity: 0.78 }} />
      <div className="absolute inset-0 bg-gradient-to-r from-black/50 via-transparent to-transparent" />
    </motion.div>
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

  // Pinned while the page scrolls through the track; each slide owns an equal stretch of it.
  const { scrollYProgress } = useScroll({ target: track, offset: ["start start", "end end"] });
  const smooth = useSpring(scrollYProgress, { stiffness: 90, damping: 24, restDelta: 0.0005 });
  useMotionValueEvent(scrollYProgress, "change", (p) => setIndex(slideAt(p, count)));
  const local = useTransform(smooth, (p) => Math.min(1, Math.max(0, p * count - slideAt(p, count))));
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
        mx.set((e.clientX / window.innerWidth) * 2 - 1);
        my.set((e.clientY / window.innerHeight) * 2 - 1);
      }}
    >
      <div ref={track} data-hero-track className="relative" style={{ height: `calc(100svh + ${count * PER_SLIDE}svh)` }}>
        <motion.div
          className="sticky top-16 h-[calc(100svh-4rem)] overflow-hidden md:top-18 md:h-[calc(100svh-4.5rem)]"
          initial={false}
          animate={{ backgroundColor: slide.palette.bg }}
          transition={{ duration: 0.9 }}
        >
          <AnimatePresence initial={false}>
            <Backdrop key={slide.id} slide={slide} />
          </AnimatePresence>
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
        <Backdrop slide={slides[0]} />
        <Stage slide={slides[0]} animate={false} priority />
      </div>
    </section>
  );
}
