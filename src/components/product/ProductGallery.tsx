"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRef, useState } from "react";
import { cn } from "@/lib/utils/cn";
import { formatNumber } from "@/lib/utils/format";

interface Props {
  images: string[];
  active: string;
  onChange: (src: string) => void;
  alt: string;
  /** Percent off, shown as a badge on the photo. */
  discount?: number;
}

export function ProductGallery({ images, active, onChange, alt, discount }: Props) {
  const index = Math.max(0, images.indexOf(active));
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const frame = useRef<HTMLDivElement>(null);
  const swipe = useRef<number | null>(null);
  const step = (d: number) => onChange(images[(index + d + images.length) % images.length]);

  return (
    <div className="flex flex-col gap-3 lg:flex-row-reverse lg:gap-4">
      {images.length > 1 && (
        <div className="hidden w-20 flex-col gap-2.5 lg:flex">
          {images.map((src, i) => (
            <button
              key={src}
              type="button"
              aria-label={`ছবি ${formatNumber(i + 1)}`}
              aria-pressed={src === active}
              onClick={() => onChange(src)}
              className={cn(
                "relative aspect-[4/5] w-full shrink-0 overflow-hidden rounded-lg bg-surface ring-2 transition",
                src === active ? "ring-ink" : "ring-transparent opacity-55 hover:opacity-100",
              )}
            >
              <Image src={src} alt="" fill sizes="80px" className="object-cover" />
            </button>
          ))}
        </div>
      )}

      <div
        ref={frame}
        className="group bg-surface relative aspect-[4/5] flex-1 touch-pan-y overflow-hidden sm:rounded-2xl"
        onPointerDown={(e) => {
          if (e.pointerType === "mouse") return;
          swipe.current = e.clientX;
        }}
        onPointerUp={(e) => {
          if (swipe.current === null || images.length < 2) return;
          const dx = e.clientX - swipe.current;
          swipe.current = null;
          if (Math.abs(dx) > 40) step(dx < 0 ? 1 : -1);
        }}
        onMouseMove={(e) => {
          if (window.matchMedia("(hover: none)").matches) return;
          const r = frame.current!.getBoundingClientRect();
          setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
        }}
        onMouseLeave={() => setZoom(null)}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={active}
            className="absolute inset-0"
            initial={{ opacity: 0, scale: 1.02 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <Image
              src={active}
              alt={alt}
              fill
              priority
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover transition-transform duration-200 ease-out"
              style={zoom ? { transform: "scale(1.9)", transformOrigin: `${zoom.x}% ${zoom.y}%` } : undefined}
            />
          </motion.div>
        </AnimatePresence>

        {discount ? (
          <span className="pointer-events-none absolute top-4 left-4 rounded-xl bg-rose-500 px-3 py-1.5 text-sm font-bold text-white shadow">
            -{formatNumber(discount)}%
          </span>
        ) : null}

        {images.length > 1 && (
          <>
            <button
              type="button"
              aria-label="আগের ছবি"
              onClick={() => step(-1)}
              className="text-ink absolute top-1/2 left-3 hidden h-10 w-10 lg:grid -translate-y-1/2 place-items-center rounded-full bg-white/90 shadow-sm transition hover:scale-105 lg:opacity-0 lg:group-hover:opacity-100 lg:focus-visible:opacity-100"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              aria-label="পরের ছবি"
              onClick={() => step(1)}
              className="text-ink absolute top-1/2 right-3 hidden h-10 w-10 lg:grid -translate-y-1/2 place-items-center rounded-full bg-white/90 shadow-sm transition hover:scale-105 lg:opacity-0 lg:group-hover:opacity-100 lg:focus-visible:opacity-100"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
            <span className="pointer-events-none absolute right-4 bottom-4 hidden rounded-full bg-black/55 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur lg:block">
              {formatNumber(index + 1)}/{formatNumber(images.length)}
            </span>
            <div className="absolute inset-x-0 bottom-4 flex justify-center gap-1.5 lg:hidden">
              {images.map((src, i) => (
                <button
                  key={src}
                  type="button"
                  aria-label={`ছবি ${formatNumber(i + 1)}`}
                  aria-current={src === active}
                  onClick={() => onChange(src)}
                  className={cn("h-1.5 rounded-full transition-all", src === active ? "w-6 bg-white" : "w-1.5 bg-white/60")}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
