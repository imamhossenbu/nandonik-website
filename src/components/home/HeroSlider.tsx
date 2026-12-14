"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperType } from "swiper";
import { A11y, Autoplay, EffectFade } from "swiper/modules";
import "swiper/css";
import "swiper/css/effect-fade";
import type { HeroSlide } from "@/data/hero-slides";
import { cn } from "@/lib/utils/cn";
import { formatNumber } from "@/lib/utils/format";

/** Banner edge colours (sampled from the images) fill the sides on wide screens, so the banner reads as full-bleed. */
const EDGE_LEFT = "#faf6ea";
const EDGE_RIGHT = "#d8e9f0";
const band = { background: `linear-gradient(90deg, ${EDGE_LEFT} 50%, ${EDGE_RIGHT} 50%)` };
/** 16:9 banner, capped at 660px tall (≈1173px wide) and centred; never cropped. */
const box =
  "relative mx-auto block aspect-[16/9] w-full max-w-[1173px] overflow-hidden min-[1174px]:[mask-image:linear-gradient(90deg,transparent,#000_4%,#000_96%,transparent)]";

function Banner({ slide, active, priority }: { slide: HeroSlide; active: boolean; priority: boolean }) {
  const reduce = useReducedMotion();
  return (
    <Link href={slide.href} className={box}>
      <motion.div
        className="absolute inset-0"
        initial={false}
        animate={active && !reduce ? { scale: 1.045 } : { scale: 1 }}
        transition={active ? { duration: 6, ease: "linear" } : { duration: 0.6 }}
      >
        <Image
          src={slide.image}
          alt={slide.alt}
          fill
          priority={priority}
          sizes="(min-width: 1174px) 1173px, 100vw"
          className="object-cover"
        />
      </motion.div>
      {/* Soft light sweep across the banner when it becomes active. */}
      {active && !reduce && (
        <motion.span
          aria-hidden
          className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 bg-gradient-to-r from-transparent via-white/30 to-transparent"
          initial={{ x: "0%" }}
          animate={{ x: "450%" }}
          transition={{ duration: 1.6, delay: 0.5, ease: "easeInOut" }}
        />
      )}
    </Link>
  );
}

export function HeroSlider({ slides }: { slides: HeroSlide[] }) {
  const swiperRef = useRef<SwiperType | null>(null);
  const [active, setActive] = useState(0);

  return (
    <section aria-roledescription="carousel" aria-label="অফার ব্যানার">
      <div className="relative" style={band}>
        <Swiper
          modules={[Autoplay, EffectFade, A11y]}
          effect="fade"
          fadeEffect={{ crossFade: true }}
          loop={slides.length > 1}
          speed={800}
          autoplay={{ delay: 5000, disableOnInteraction: false, pauseOnMouseEnter: true }}
          onSwiper={(s) => {
            swiperRef.current = s;
          }}
          onSlideChange={(s) => setActive(s.realIndex)}
          className="w-full"
        >
          {slides.map((slide, i) => (
            <SwiperSlide key={slide.id} style={band}>
              <Banner slide={slide} active={active === i} priority={i === 0} />
            </SwiperSlide>
          ))}
        </Swiper>

        {slides.length > 1 && (
          <>
            <button
              type="button"
              aria-label="আগের অফার"
              onClick={() => swiperRef.current?.slidePrev()}
              className="text-navy absolute top-1/2 left-4 z-10 hidden h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/85 shadow backdrop-blur transition hover:scale-105 hover:bg-white md:grid"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              aria-label="পরের অফার"
              onClick={() => swiperRef.current?.slideNext()}
              className="text-navy absolute top-1/2 right-4 z-10 hidden h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/85 shadow backdrop-blur transition hover:scale-105 hover:bg-white md:grid"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}
      </div>

      {slides.length > 1 && (
        <div className="flex justify-center gap-2 pt-4">
          {slides.map((s, i) => (
            <button
              key={s.id}
              type="button"
              aria-label={`স্লাইড ${formatNumber(i + 1)}`}
              aria-current={active === i}
              onClick={() => swiperRef.current?.slideToLoop(i)}
              className={cn("h-2.5 rounded-full transition-all", active === i ? "bg-navy w-8" : "w-2.5 bg-navy/25 hover:bg-navy/40")}
            />
          ))}
        </div>
      )}
    </section>
  );
}

/** Static first banner, the prerendered fallback while Swiper loads (Swiper reads the clock during render). */
export function HeroStatic({ slides }: { slides: HeroSlide[] }) {
  return (
    <section aria-label="অফার ব্যানার">
      <div style={band}>
        <Banner slide={slides[0]} active={false} priority />
      </div>
      <div className="h-[26px]" />
    </section>
  );
}
