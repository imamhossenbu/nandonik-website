"use client";

import Image from "next/image";
import { motion, useReducedMotion, type Transition } from "framer-motion";
import type { HeroScene } from "@/data/hero-slides";

/* ---------- small animated decorations ---------- */

function SparkleStar({ className, delay = 0, still }: { className: string; delay?: number; still: boolean }) {
  return (
    <motion.svg
      viewBox="0 0 24 24"
      aria-hidden
      className={`absolute text-gold drop-shadow-[0_0_6px_rgba(240,200,110,0.9)] ${className}`}
      animate={still ? undefined : { scale: [0.6, 1.15, 0.6], opacity: [0.35, 1, 0.35], rotate: [0, 45, 0] }}
      transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut", delay }}
    >
      <path d="M12 0 C13 8 16 11 24 12 C16 13 13 16 12 24 C11 16 8 13 0 12 C8 11 11 8 12 0 Z" fill="currentColor" />
    </motion.svg>
  );
}

function Mist({ still }: { still: boolean }) {
  if (still) return null;
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      {Array.from({ length: 9 }, (_, i) => (
        <motion.span
          key={i}
          className="absolute bottom-0 left-1/2 h-1.5 w-1.5 rounded-full bg-white shadow-[0_0_8px_3px_rgba(255,240,200,0.8)]"
          initial={{ opacity: 0, x: 0, y: 0 }}
          animate={{ opacity: [0, 0.9, 0], x: [0, (i % 2 ? 1 : -1) * (8 + i * 3), (i % 2 ? 1 : -1) * (14 + i * 4)], y: [0, -40 - i * 6, -90 - i * 8] }}
          transition={{ duration: 3 + (i % 3) * 0.6, repeat: Infinity, delay: i * 0.35, ease: "easeOut" }}
        />
      ))}
    </div>
  );
}

function Wind({ className, still }: { className: string; still: boolean }) {
  return (
    <svg viewBox="0 0 80 60" aria-hidden className={`absolute ${className}`}>
      {[10, 26, 42].map((y, i) => (
        <motion.path
          key={y}
          d={`M2 ${y} Q 30 ${y - 8} 50 ${y} T 78 ${y - 4}`}
          stroke="#9cc4d3"
          strokeWidth="2.2"
          strokeLinecap="round"
          fill="none"
          strokeDasharray="40 80"
          animate={still ? undefined : { strokeDashoffset: [120, 0], opacity: [0, 1, 0] }}
          transition={{ duration: 1.8, repeat: Infinity, delay: i * 0.4, ease: "easeInOut" }}
        />
      ))}
    </svg>
  );
}

function Drops({ className, still }: { className: string; still: boolean }) {
  return (
    <div aria-hidden className={`absolute ${className}`}>
      {[
        [10, 30, 10],
        [38, 18, 7],
        [64, 40, 9],
        [80, 12, 5],
      ].map(([x, y, s], i) => (
        <motion.span
          key={i}
          className="absolute rounded-[50%_50%_50%_50%/60%_60%_40%_40%] bg-gradient-to-br from-white to-sky-200/60 shadow-[inset_-1px_-2px_3px_rgba(80,140,170,0.35),0_2px_4px_rgba(30,58,95,0.15)]"
          style={{ left: `${x}%`, top: `${y}%`, width: s, height: s * 0.8 }}
          animate={still ? undefined : { opacity: [0.6, 1, 0.6], scale: [1, 1.12, 1] }}
          transition={{ duration: 2.2, repeat: Infinity, delay: i * 0.5 }}
        />
      ))}
    </div>
  );
}

function Leaf({ className, delay, still }: { className: string; delay: number; still: boolean }) {
  return (
    <motion.svg
      viewBox="0 0 40 24"
      aria-hidden
      className={`absolute ${className}`}
      animate={still ? undefined : { x: [0, 14, 0], y: [0, -10, 0], rotate: [-10, 14, -10] }}
      transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay }}
    >
      <path d="M2 20 C10 2 30 0 38 4 C30 10 22 22 2 20 Z" fill="#8fcf9d" />
      <path d="M4 19 C14 12 24 8 36 5" stroke="#5fa873" strokeWidth="1.2" fill="none" />
    </motion.svg>
  );
}

/* ---------- podiums ---------- */

function RoundPodium({ className }: { className: string }) {
  return (
    <div className={`absolute ${className}`} aria-hidden>
      <div className="relative">
        <div className="h-[18%] min-h-5 rounded-[50%] border-b-[3px] border-gold/80 bg-gradient-to-b from-white to-[#f3f5f6] shadow-[0_14px_28px_-12px_rgba(30,58,95,0.45)]" style={{ aspectRatio: "5 / 1" }} />
        <div className="-mt-[6%] h-10 rounded-b-[45%] bg-gradient-to-b from-[#f7f8f9] to-[#e3e9ec] sm:h-14" />
      </div>
    </div>
  );
}

function Block({ className, tall }: { className: string; tall?: boolean }) {
  return (
    <div className={`absolute ${className}`} aria-hidden>
      <div className="h-3 rounded-t-md bg-gradient-to-r from-[#e3f3f3] to-[#d2ecec] sm:h-4" style={{ transform: "skewX(-30deg)", transformOrigin: "bottom" }} />
      <div className={`rounded-b-md bg-gradient-to-b from-[#cfe9ea] to-[#b6dde0] shadow-[0_16px_30px_-14px_rgba(30,58,95,0.4)] ${tall ? "h-16 sm:h-24" : "h-9 sm:h-12"}`} />
    </div>
  );
}

/* ---------- real product cut-outs ---------- */

/** Transparent cut-outs of real product photos (Unsplash License), made with scripts/cutout.mjs. */
export const HERO_PRODUCTS = {
  attar: { src: "/hero/attar.webp", alt: "আতর", w: 468, h: 1155 },
  umbrellaBlue: { src: "/hero/umbrella-blue.webp", alt: "ছাতা", w: 700, h: 683 },
  umbrellaRed: { src: "/hero/umbrella-red.webp", alt: "অটো ছাতা", w: 700, h: 677 },
  fanMint: { src: "/hero/fan-mint.webp", alt: "রিচার্জেবল মিনি ফ্যান", w: 700, h: 695 },
  fanOrange: { src: "/hero/fan-orange.webp", alt: "পোর্টেবল মিনি ফ্যান", w: 700, h: 702 },
} as const;

type ProductKey = keyof typeof HERO_PRODUCTS;

/** A product photo with a soft shadow and a light sheen that sweeps across it. */
function ProductPhoto({ product, still, sizes }: { product: ProductKey; still: boolean; sizes: string }) {
  const p = HERO_PRODUCTS[product];
  const mask = { maskImage: `url(${p.src})`, WebkitMaskImage: `url(${p.src})`, maskSize: "100% 100%", WebkitMaskSize: "100% 100%" } as const;
  return (
    <div className="relative">
      <Image
        src={p.src}
        alt={p.alt}
        width={p.w}
        height={p.h}
        sizes={sizes}
        priority
        className="h-auto w-full drop-shadow-[0_18px_22px_rgba(30,58,95,0.35)]"
      />
      {!still && (
        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            ...mask,
            backgroundImage: "linear-gradient(105deg, transparent 38%, rgba(255,255,255,0.65) 50%, transparent 62%)",
            backgroundSize: "260% 100%",
          }}
          animate={{ backgroundPosition: ["130% 0%", "-30% 0%"] }}
          transition={{ duration: 1.8, repeat: Infinity, repeatDelay: 3.2, ease: "easeInOut" }}
        />
      )}
    </div>
  );
}

/* ---------- scenes ---------- */

type Slot = { product: ProductKey; className: string; sizes: string; float: number; delay: number; tilt?: number; sway?: boolean };

const SCENES: Record<HeroScene, Slot[]> = {
  essentials: [
    { product: "umbrellaBlue", className: "bottom-[30%] left-[31%] w-[46%]", sizes: "300px", float: 9, delay: 0.15, tilt: -14, sway: true },
    { product: "attar", className: "bottom-[16%] left-[21%] w-[12%]", sizes: "90px", float: 6, delay: 0.05 },
    { product: "fanMint", className: "bottom-[14%] right-[7%] w-[23%]", sizes: "160px", float: 5, delay: 0.25, tilt: 4 },
  ],
  attar: [{ product: "attar", className: "bottom-[16%] left-[42%] w-[16%]", sizes: "120px", float: 8, delay: 0.1 }],
  summer: [
    { product: "umbrellaRed", className: "bottom-[30%] left-[31%] w-[44%]", sizes: "300px", float: 9, delay: 0.15, tilt: 12, sway: true },
    { product: "fanOrange", className: "bottom-[15%] left-[14%] w-[22%]", sizes: "160px", float: 6, delay: 0.05, tilt: -5 },
    { product: "fanMint", className: "bottom-[14%] right-[7%] w-[21%]", sizes: "150px", float: 5, delay: 0.25, tilt: 5 },
  ],
};

function SceneExtras({ scene, still }: { scene: HeroScene; still: boolean }) {
  if (scene === "attar") {
    return (
      <>
        <div className="absolute bottom-[60%] left-[44%] h-[30%] w-[12%]"><Mist still={still} /></div>
        <SparkleStar className="top-[30%] left-[30%] h-7 w-7" delay={0.3} still={still} />
        <SparkleStar className="top-[26%] right-[30%] h-5 w-5" delay={1.1} still={still} />
        <SparkleStar className="bottom-[34%] right-[36%] h-4 w-4" delay={1.8} still={still} />
      </>
    );
  }
  return (
    <>
      {scene === "essentials" && <div className="absolute bottom-[62%] left-[22%] h-[30%] w-[10%]"><Mist still={still} /></div>}
      <Wind className="top-[34%] right-[0%] w-[14%]" still={still} />
      {scene === "summer" && <Wind className="top-[40%] left-[1%] w-[12%] -scale-x-100" still={still} />}
      <Drops className="bottom-[22%] left-[46%] h-[8%] w-[24%]" still={still} />
    </>
  );
}

/** Banner-style product scene: glowing arc, podiums and real product cut-outs, all animated. */
export function HeroVisual({ scene, active }: { scene: HeroScene; active: boolean }) {
  const reduce = useReducedMotion() ?? false;
  const slots = SCENES[scene];
  const enter = (delay: number): Transition => ({ type: "spring", stiffness: 140, damping: 16, delay });

  return (
    <div className="relative mx-auto aspect-[5/4] w-full max-w-[600px] select-none">
      {/* glowing arc + arch window */}
      <motion.div
        aria-hidden
        className="absolute top-[3%] left-1/2 aspect-square w-[80%] -translate-x-1/2 rounded-full border-2 border-white/90"
        animate={reduce ? undefined : { boxShadow: ["0 0 30px 4px rgba(255,236,190,0.35)", "0 0 60px 12px rgba(255,236,190,0.75)", "0 0 30px 4px rgba(255,236,190,0.35)"] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        aria-hidden
        className="absolute top-[3%] left-1/2 aspect-square w-[80%] -translate-x-1/2 rounded-full"
        style={{ background: "conic-gradient(from 0deg, transparent 0deg, rgba(255,245,215,0.9) 30deg, transparent 70deg)", WebkitMask: "radial-gradient(circle, transparent 64%, #000 65%, #000 67%, transparent 68%)", mask: "radial-gradient(circle, transparent 64%, #000 65%, #000 67%, transparent 68%)" }}
        animate={reduce ? undefined : { rotate: 360 }}
        transition={{ duration: 9, repeat: Infinity, ease: "linear" }}
      />
      <div aria-hidden className="absolute top-[12%] right-[5%] h-[62%] w-[28%] rounded-t-full border border-white/80 bg-white/25 backdrop-blur-[1px]" />

      <SparkleStar className="top-[1%] right-[20%] h-8 w-8" still={reduce} />
      <SparkleStar className="top-[20%] left-[12%] h-5 w-5" delay={0.8} still={reduce} />
      <SparkleStar className="top-[38%] left-[4%] h-4 w-4" delay={1.4} still={reduce} />
      <SparkleStar className="top-[12%] left-[30%] h-3.5 w-3.5" delay={2} still={reduce} />
      <Leaf className="top-[18%] right-[3%] w-[7%]" delay={0} still={reduce} />
      <Leaf className="top-[52%] right-[30%] w-[4%] opacity-70" delay={2.5} still={reduce} />

      {/* podiums */}
      {scene === "attar" ? (
        <RoundPodium className="bottom-[6%] left-[28%] w-[44%]" />
      ) : (
        <>
          <Block className="bottom-[9%] left-[40%] w-[34%]" tall />
          <Block className="right-[3%] bottom-[5%] w-[27%]" />
          <RoundPodium className="bottom-[6%] left-[9%] w-[36%]" />
        </>
      )}

      {/* shopping bags */}
      <svg viewBox="0 0 40 50" aria-hidden className="absolute bottom-[7%] left-0 hidden w-[9%] sm:block">
        <path d="M10 16 C10 2 30 2 30 16" stroke="#9cc4d3" strokeWidth="2.5" fill="none" />
        <path d="M4 14 H36 L38 50 H2 Z" fill="#cfe6ee" />
        <path d="M4 14 H36 L37 22 H3 Z" fill="#bcdbe6" />
      </svg>
      <svg viewBox="0 0 40 50" aria-hidden className="absolute right-0 bottom-[9%] hidden w-[8%] sm:block">
        <path d="M10 16 C10 2 30 2 30 16" stroke="#d2b089" strokeWidth="2.5" fill="none" />
        <path d="M4 14 H36 L38 50 H2 Z" fill="#f1dcc2" />
      </svg>

      {/* products */}
      {slots.map((slot, i) => (
        <motion.div
          key={`${scene}-${slot.product}`}
          className={`absolute ${slot.className}`}
          initial={reduce ? false : { opacity: 0, y: -40, scale: 0.85 }}
          animate={active ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: -40, scale: 0.85 }}
          transition={enter(slot.delay)}
        >
          <motion.div
            style={{ rotate: slot.tilt ?? 0, transformOrigin: "50% 90%" }}
            animate={
              reduce
                ? undefined
                : { y: [0, -slot.float, 0], rotate: slot.sway ? [(slot.tilt ?? 0) - 3, (slot.tilt ?? 0) + 3, (slot.tilt ?? 0) - 3] : slot.tilt ?? 0 }
            }
            transition={{ duration: 3.6 + i * 0.5, repeat: Infinity, ease: "easeInOut", delay: i * 0.3 }}
          >
            <ProductPhoto product={slot.product} still={reduce} sizes={slot.sizes} />
          </motion.div>
        </motion.div>
      ))}

      <SceneExtras scene={scene} still={reduce} />
    </div>
  );
}
