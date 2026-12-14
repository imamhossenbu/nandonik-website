"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, BadgeCheck, ChevronLeft, ChevronRight, Truck } from "lucide-react";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperType } from "swiper";
import { A11y, Autoplay, EffectFade } from "swiper/modules";
import "swiper/css";
import "swiper/css/effect-fade";
import type { HeroSlide } from "@/data/hero-slides";
import { cn } from "@/lib/utils/cn";
import { toBanglaDigits } from "@/lib/utils/format";
import { HeroVisual } from "./HeroVisual";

const item = {
  hidden: { opacity: 0, y: 18 },
  show: (i: number) => ({ opacity: 1, y: 0, transition: { delay: 0.1 + i * 0.09, duration: 0.5, ease: [0.22, 1, 0.36, 1] as const } }),
};

function SlideContent({ slide, active, first }: { slide: HeroSlide; active: boolean; first: boolean }) {
  const anim = { variants: item, initial: first ? false : "hidden", animate: active ? "show" : "hidden" } as const;
  return (
    <div
      className="relative overflow-hidden"
      style={{ backgroundImage: `linear-gradient(115deg, ${slide.bgFrom} 0%, #eef5f8 48%, ${slide.bgTo} 100%)` }}
    >
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[22%] bg-gradient-to-t from-white/70 to-transparent" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-4 px-4 pt-6 pb-14 sm:px-6 md:grid-cols-[1.05fr_1fr] md:gap-8 md:py-14 lg:py-16">
        <div className="order-2 flex flex-col items-start gap-3 md:order-1 md:gap-5">
          <motion.span custom={0} {...anim} className="rounded-full border-2 border-gold/80 bg-white/85 px-4 py-1.5 font-latin text-[11px] font-semibold tracking-wide text-gray-900 shadow-sm sm:text-sm">
            {slide.badge}
          </motion.span>
          <motion.h2 custom={1} {...anim} className="font-bangla text-[2rem] leading-[1.15] font-bold text-gray-950 sm:text-5xl lg:text-6xl">
            {slide.title}
          </motion.h2>
          <motion.p custom={2} {...anim} className="font-bangla text-lg font-semibold text-gray-900 sm:text-2xl">
            {slide.subtitle}
          </motion.p>

          <motion.div custom={3} {...anim} className="flex items-stretch overflow-hidden rounded-2xl border-2 border-gold/70 bg-white/90 shadow-[0_10px_30px_-14px_rgba(30,58,95,0.35)]">
            <p className="font-bangla flex max-w-[11rem] items-center px-4 py-3 text-[15px] leading-snug font-bold text-gray-900 sm:max-w-[14rem] sm:px-5 sm:text-lg">
              {slide.highlight}
            </p>
            <div className="bg-navy relative -my-0.5 -mr-0.5 flex flex-col justify-center px-4 py-2 text-center text-white [clip-path:polygon(12%_0,100%_0,100%_100%,0_100%)] sm:px-6">
              <span className="font-latin text-[10px] font-semibold tracking-wider text-gold-light sm:text-xs">{slide.discount.prefix}</span>
              <span className="font-latin flex items-baseline justify-center gap-0.5 leading-none">
                <span className="text-gold text-3xl font-extrabold sm:text-4xl">{slide.discount.value}</span>
                <span className="text-gold text-xs font-bold">{slide.discount.suffix}</span>
              </span>
              <span className="font-bangla mt-0.5 text-xs font-semibold sm:text-sm">{slide.discount.note}</span>
            </div>
          </motion.div>

          <motion.div custom={4} {...anim}>
            <Link
              href={slide.ctaHref}
              className="bg-cta-gradient group inline-flex flex-col items-center rounded-full px-9 py-2.5 text-gray-950 shadow-[0_12px_28px_-10px_rgba(245,158,11,0.85)] ring-2 ring-white/70 transition hover:brightness-105 active:scale-[0.98] sm:px-12 sm:py-3"
            >
              <span className="font-latin text-lg font-extrabold tracking-wide sm:text-2xl">{slide.ctaLabel}</span>
              <span className="font-bangla flex items-center gap-1 text-sm font-semibold sm:text-base">
                {slide.ctaSub}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </span>
            </Link>
          </motion.div>

          <motion.div custom={5} {...anim} className="flex items-center gap-4 pt-1 text-gray-900 sm:gap-6">
            <span className="flex items-center gap-2 text-xs font-medium sm:text-sm">
              <Truck className="text-navy h-7 w-7 shrink-0 sm:h-8 sm:w-8" />
              <span className="font-bangla leading-tight">দেশজুড়ে ক্যাশ অন ডেলিভারি</span>
            </span>
            <span className="h-8 w-px bg-gray-300" />
            <span className="flex items-center gap-2 text-xs font-medium sm:text-sm">
              <BadgeCheck className="text-navy h-7 w-7 shrink-0 sm:h-8 sm:w-8" />
              <span className="font-latin leading-tight">100% Quality Guaranteed</span>
            </span>
          </motion.div>
        </div>

        <motion.div
          className="order-1 md:order-2"
          initial={first ? false : { opacity: 0, scale: 0.94 }}
          animate={active ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.94 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          <HeroVisual visuals={slide.visuals} priority={first} />
        </motion.div>
      </div>
    </div>
  );
}

export function HeroSlider({ slides }: { slides: HeroSlide[] }) {
  const swiperRef = useRef<SwiperType | null>(null);
  const [active, setActive] = useState(0);

  return (
    <section aria-roledescription="carousel" aria-label="অফার ব্যানার" className="relative">
      <Swiper
        modules={[Autoplay, EffectFade, A11y]}
        effect="fade"
        fadeEffect={{ crossFade: true }}
        loop={slides.length > 1}
        speed={700}
        autoplay={{ delay: 5000, disableOnInteraction: false, pauseOnMouseEnter: true }}
        onSwiper={(s) => {
          swiperRef.current = s;
        }}
        onSlideChange={(s) => setActive(s.realIndex)}
        className="w-full"
      >
        {slides.map((slide, i) => (
          <SwiperSlide key={slide.id}>
            <SlideContent slide={slide} active={active === i} first={i === 0} />
          </SwiperSlide>
        ))}
      </Swiper>

      {slides.length > 1 && (
        <>
          <button
            type="button"
            aria-label="আগের অফার"
            onClick={() => swiperRef.current?.slidePrev()}
            className="text-navy absolute top-1/2 left-3 z-10 hidden h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/80 shadow backdrop-blur hover:bg-white lg:grid"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            aria-label="পরের অফার"
            onClick={() => swiperRef.current?.slideNext()}
            className="text-navy absolute top-1/2 right-3 z-10 hidden h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/80 shadow backdrop-blur hover:bg-white lg:grid"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
          <div className="absolute inset-x-0 bottom-4 z-10 flex justify-center gap-2">
            {slides.map((s, i) => (
              <button
                key={s.id}
                type="button"
                aria-label={`স্লাইড ${toBanglaDigits(i + 1)}`}
                aria-current={active === i}
                onClick={() => swiperRef.current?.slideToLoop(i)}
                className={cn("h-2.5 rounded-full transition-all", active === i ? "bg-navy w-8" : "w-2.5 bg-navy/25 hover:bg-navy/40")}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}

/** Static first slide, used as the prerendered fallback while Swiper loads (Swiper reads the clock during render). */
export function HeroStatic({ slides }: { slides: HeroSlide[] }) {
  return (
    <section aria-label="অফার ব্যানার" className="relative">
      <SlideContent slide={slides[0]} active first />
    </section>
  );
}
