"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion, type PanInfo } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useState } from "react";
import type { HeroSlide } from "@/data/hero-slides";
import { cn } from "@/lib/utils/cn";
import { formatNumber } from "@/lib/utils/format";

const DURATION = 6000;
const pad = (n: number) => String(n).padStart(2, "0");
/** 16:9, full width up to 1680px, centred; on wider screens the sides fade into the banner's edge colours. */
const frame =
  "relative mx-auto aspect-[16/9] w-full max-w-[1680px] overflow-hidden min-[1680px]:[mask-image:linear-gradient(90deg,transparent,#000_3%,#000_97%,transparent)]";

/** Next banner flies in from the side it is coming from (tilted, blurred, a little small); the old one sinks back. */
const variants = {
  enter: (dir: number) => ({ x: `${dir * 45}%`, rotate: dir * 3, scale: 0.9, opacity: 0, filter: "blur(10px)" }),
  center: { x: "0%", rotate: 0, scale: 1, opacity: 1, filter: "blur(0px)" },
  exit: (dir: number) => ({ x: `${dir * -18}%`, rotate: 0, scale: 0.92, opacity: 0, filter: "blur(6px)" }),
};

function Banner({ slide, priority, zoom }: { slide: HeroSlide; priority: boolean; zoom: boolean }) {
  return (
    <Link href={slide.href} className="absolute inset-0 block">
      <motion.div
        className="absolute inset-0"
        initial={zoom ? { scale: 1.06 } : false}
        animate={{ scale: 1 }}
        transition={{ duration: DURATION / 1000 + 1, ease: "easeOut" }}
      >
        <Image src={slide.image} alt={slide.alt} fill priority={priority} sizes="(min-width: 1680px) 1680px, 100vw" className="object-cover" />
      </motion.div>
    </Link>
  );
}

export function HeroSlider({ slides }: { slides: HeroSlide[] }) {
  const reduce = useReducedMotion();
  const [[index, dir], setState] = useState<[number, number]>([0, 1]);
  const [paused, setPaused] = useState(false);
  const count = slides.length;
  const go = (to: number, d?: number) => setState(([cur]) => [((to % count) + count) % count, d ?? (to >= cur ? 1 : -1)]);
  const slide = slides[index];

  useEffect(() => {
    if (paused || count < 2) return;
    const t = setTimeout(() => setState(([cur]) => [(cur + 1) % count, 1]), DURATION);
    return () => clearTimeout(t);
  }, [index, paused, count]);

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -60 || info.velocity.x < -400) go(index + 1, 1);
    else if (info.offset.x > 60 || info.velocity.x > 400) go(index - 1, -1);
  };

  return (
    <section aria-roledescription="carousel" aria-label="অফার ব্যানার" className="w-full">
      <div className="group relative" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
        {/* Side fill for screens wider than the banner, in the active banner's edge colours */}
        <div aria-hidden className="absolute inset-0 flex">
          <motion.div className="flex-1" initial={false} animate={{ backgroundColor: slide.edges[0] }} transition={{ duration: 0.8 }} />
          <motion.div className="flex-1" initial={false} animate={{ backgroundColor: slide.edges[1] }} transition={{ duration: 0.8 }} />
        </div>
        <div data-hero-frame className={frame} style={{ perspective: 1400 }}>
          <AnimatePresence initial={false} custom={dir} mode="popLayout">
            <motion.div
              key={slide.id}
              custom={dir}
              variants={reduce ? undefined : variants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{
                x: { type: "spring", stiffness: 70, damping: 18, mass: 0.9 },
                rotate: { type: "spring", stiffness: 70, damping: 18 },
                scale: { type: "spring", stiffness: 90, damping: 20 },
                opacity: { duration: 0.5 },
                filter: { duration: 0.6 },
              }}
              drag={count > 1 ? "x" : false}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.18}
              onDragEnd={onDragEnd}
              className="absolute inset-0 overflow-hidden"
              aria-roledescription="slide"
              aria-label={`${formatNumber(index + 1)} / ${formatNumber(count)}`}
            >
              <Banner slide={slide} priority={index === 0} zoom={!reduce} />
            </motion.div>
          </AnimatePresence>
        </div>

        {count > 1 && (
          <>
            <button
              type="button"
              aria-label="আগের অফার"
              onClick={() => go(index - 1, -1)}
              className="text-ink absolute top-1/2 left-4 z-10 hidden h-11 w-11 lg:left-8 -translate-y-1/2 place-items-center rounded-full bg-white/85 opacity-0 backdrop-blur transition group-hover:opacity-100 hover:bg-white md:grid"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              aria-label="পরের অফার"
              onClick={() => go(index + 1, 1)}
              className="text-ink absolute top-1/2 right-4 z-10 hidden h-11 w-11 lg:right-8 -translate-y-1/2 place-items-center rounded-full bg-white/85 opacity-0 backdrop-blur transition group-hover:opacity-100 hover:bg-white md:grid"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}
      </div>

      {count > 1 && (
        <div className="mt-4 flex items-center justify-center gap-4 px-4">
          <p data-testid="hero-counter" className="font-latin text-ink w-12 text-right text-sm tabular-nums">
            <span className="font-semibold">{pad(index + 1)}</span>
            <span className="text-muted">/{pad(count)}</span>
          </p>
          <div className="flex gap-1.5">
            {slides.map((s, i) => (
              <button
                key={s.id}
                type="button"
                aria-label={`স্লাইড ${formatNumber(i + 1)}`}
                aria-current={index === i}
                onClick={() => go(i)}
                className={cn("relative h-1 overflow-hidden rounded-full bg-black/10 transition-all duration-500", index === i ? "w-12" : "w-6 hover:bg-black/20", paused && "review-paused")}
              >
                {index === i && <span key={index} className="review-progress bg-ink absolute inset-0 rounded-full" style={{ animationDuration: `${DURATION}ms` }} />}
              </button>
            ))}
          </div>
          <span className="w-12" />
        </div>
      )}
    </section>
  );
}

/** Static first banner, the prerendered fallback. */
export function HeroStatic({ slides }: { slides: HeroSlide[] }) {
  return (
    <section aria-label="অফার ব্যানার" className="w-full">
      <div data-hero-frame className={frame} style={{ background: `linear-gradient(90deg, ${slides[0].edges[0]} 50%, ${slides[0].edges[1]} 50%)` }}>
        <Banner slide={slides[0]} priority zoom={false} />
      </div>
      <div className="h-[36px]" />
    </section>
  );
}
