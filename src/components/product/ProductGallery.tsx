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
  const step = (d: number) => onChange(images[(index + d + images.length) % images.length]);

  return (
    <div className="flex flex-col-reverse gap-3 lg:flex-row lg:gap-4">
      {images.length > 1 && (
        <div className="flex gap-2.5 overflow-x-auto pb-1 lg:w-20 lg:flex-col lg:overflow-visible lg:pb-0">
          {images.map((src, i) => (
            <button
              key={src}
              type="button"
              aria-label={`ছবি ${formatNumber(i + 1)}`}
              aria-pressed={src === active}
              onClick={() => onChange(src)}
              className={cn(
                "relative aspect-square w-18 shrink-0 overflow-hidden rounded-2xl bg-cream ring-2 transition lg:w-full",
                src === active ? "ring-navy" : "ring-transparent opacity-60 hover:opacity-100",
              )}
            >
              <Image src={src} alt="" fill sizes="80px" className="object-cover" />
            </button>
          ))}
        </div>
      )}

      <div
        ref={frame}
        className="group relative aspect-square flex-1 overflow-hidden rounded-3xl bg-gradient-to-b from-sky/50 to-cream ring-1 ring-navy/6"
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
              sizes="(min-width: 1024px) 45vw, 100vw"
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
              className="text-navy absolute top-1/2 left-3 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 shadow-md transition hover:scale-105 lg:opacity-0 lg:group-hover:opacity-100 lg:focus-visible:opacity-100"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              aria-label="পরের ছবি"
              onClick={() => step(1)}
              className="text-navy absolute top-1/2 right-3 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 shadow-md transition hover:scale-105 lg:opacity-0 lg:group-hover:opacity-100 lg:focus-visible:opacity-100"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
            <span className="pointer-events-none absolute right-4 bottom-4 rounded-full bg-navy-dark/70 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur">
              {formatNumber(index + 1)}/{formatNumber(images.length)}
            </span>
          </>
        )}
      </div>
    </div>
  );
}
