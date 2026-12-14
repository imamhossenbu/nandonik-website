"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/utils/cn";

interface Props {
  images: string[];
  active: string;
  onChange: (src: string) => void;
  alt: string;
}

export function ProductGallery({ images, active, onChange, alt }: Props) {
  return (
    <div className="space-y-3">
      <div className="bg-brand-gradient relative aspect-square overflow-hidden rounded-3xl ring-1 ring-gold/20">
        <AnimatePresence mode="wait">
          <motion.div key={active} className="absolute inset-0" initial={{ opacity: 0, scale: 1.03 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
            <Image src={active} alt={alt} fill priority sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
          </motion.div>
        </AnimatePresence>
      </div>
      {images.length > 1 && (
        <div className="flex gap-3">
          {images.map((src) => (
            <button
              key={src}
              type="button"
              aria-label="ছবি দেখুন"
              aria-pressed={src === active}
              onClick={() => onChange(src)}
              className={cn(
                "relative h-20 w-20 overflow-hidden rounded-2xl ring-2 transition",
                src === active ? "ring-navy" : "ring-transparent opacity-70 hover:opacity-100",
              )}
            >
              <Image src={src} alt="" fill sizes="80px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
