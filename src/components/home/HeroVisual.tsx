"use client";

import { motion, useReducedMotion, type Transition } from "framer-motion";
import type { HeroScene } from "@/data/hero-slides";
import { AttarBottle, AttarBox } from "./illustrations/AttarBottle";
import { MiniFan } from "./illustrations/MiniFan";
import { Umbrella } from "./illustrations/Umbrella";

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

/* ---------- scenes ---------- */

type Slot = { node: React.ReactNode; className: string; float: number; delay: number; sway?: boolean };

function useScene(scene: HeroScene, still: boolean): { slots: Slot[]; extras: React.ReactNode } {
  switch (scene) {
    case "attar":
      return {
        slots: [
          { node: <AttarBottle className="h-full w-full" liquid={["#f6c25b", "#b5651d"]} label="মিশক আম্বার আতর" />, className: "bottom-[19%] left-[16%] h-[34%] w-[16%]", float: 6, delay: 0.05 },
          { node: <AttarBottle className="h-full w-full" liquid={["#c2434f", "#6e1426"]} label="ঊদ আতর" />, className: "bottom-[27%] left-[42%] h-[48%] w-[22%]", float: 8, delay: 0.15 },
          { node: <AttarBottle className="h-full w-full" liquid={["#c9d36a", "#6b7a1f"]} label="চন্দন আতর" />, className: "bottom-[17%] right-[11%] h-[30%] w-[14%]", float: 5, delay: 0.25 },
        ],
        extras: (
          <>
            <div className="absolute bottom-[54%] left-[47%] h-[30%] w-[12%]"><Mist still={still} /></div>
            <div className="absolute bottom-[19%] left-[29%] h-[13%] w-[11%]"><AttarBox className="h-full w-full" /></div>
          </>
        ),
      };
    case "summer":
      return {
        slots: [
          { node: <MiniFan className="h-full w-full" body={["#ffe0e8", "#f4a6b8"]} label="পোর্টেবল ফ্যান" spinning={!still} />, className: "bottom-[19%] left-[18%] h-[40%] w-[16%]", float: 6, delay: 0.05 },
          { node: <Umbrella className="h-full w-full" canopy={["#2f9c96", "#1d6b70"]} lining="#f2c768" label="অটো ছাতা" />, className: "bottom-[26%] left-[30%] h-[60%] w-[46%]", float: 8, delay: 0.15, sway: true },
          { node: <MiniFan className="h-full w-full" label="রিচার্জেবল মিনি ফ্যান" spinning={!still} />, className: "bottom-[14%] right-[6%] h-[54%] w-[22%]", float: 5, delay: 0.25 },
        ],
        extras: (
          <>
            <Wind className="top-[30%] right-[0%] w-[14%]" still={still} />
            <Wind className="top-[44%] left-[2%] w-[12%] -scale-x-100" still={still} />
            <Drops className="bottom-[22%] left-[46%] h-[8%] w-[24%]" still={still} />
          </>
        ),
      };
    default:
      return {
        slots: [
          { node: <AttarBottle className="h-full w-full" />, className: "bottom-[19%] left-[19%] h-[40%] w-[17%]", float: 6, delay: 0.05 },
          { node: <Umbrella className="h-full w-full" />, className: "bottom-[26%] left-[32%] h-[62%] w-[46%]", float: 9, delay: 0.15, sway: true },
          { node: <MiniFan className="h-full w-full" spinning={!still} />, className: "bottom-[14%] right-[6%] h-[54%] w-[22%]", float: 5, delay: 0.25 },
        ],
        extras: (
          <>
            <div className="absolute bottom-[56%] left-[23%] h-[30%] w-[10%]"><Mist still={still} /></div>
            <div className="absolute bottom-[19%] left-[10%] h-[13%] w-[11%]"><AttarBox className="h-full w-full" /></div>
            <Wind className="top-[30%] right-[0%] w-[14%]" still={still} />
            <Drops className="bottom-[22%] left-[46%] h-[8%] w-[24%]" still={still} />
          </>
        ),
      };
  }
}

/** Banner-style product scene: glowing arc, podiums and code-drawn products, all animated. */
export function HeroVisual({ scene, active }: { scene: HeroScene; active: boolean }) {
  const reduce = useReducedMotion() ?? false;
  const { slots, extras } = useScene(scene, reduce);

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
      <SparkleStar className="top-[44%] left-[41%] h-6 w-6" delay={0.4} still={reduce} />
      <SparkleStar className="top-[12%] left-[30%] h-3.5 w-3.5" delay={2} still={reduce} />
      <Leaf className="top-[18%] right-[3%] w-[7%]" delay={0} still={reduce} />
      <Leaf className="top-[52%] right-[30%] w-[4%] opacity-70" delay={2.5} still={reduce} />

      {/* podiums */}
      <Block className="bottom-[9%] left-[40%] w-[34%]" tall />
      <Block className="right-[3%] bottom-[5%] w-[27%]" />
      <RoundPodium className="bottom-[6%] left-[9%] w-[36%]" />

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
          key={`${scene}-${i}`}
          className={`absolute ${slot.className}`}
          initial={reduce ? false : { opacity: 0, y: -40, scale: 0.85 }}
          animate={active ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: -40, scale: 0.85 }}
          transition={enter(slot.delay)}
        >
          <motion.div
            className="h-full w-full"
            animate={reduce ? undefined : { y: [0, -slot.float, 0], rotate: slot.sway ? [-14, -18, -14] : 0 }}
            style={slot.sway ? { rotate: -16, transformOrigin: "50% 85%" } : undefined}
            transition={{ duration: 3.6 + i * 0.5, repeat: Infinity, ease: "easeInOut", delay: i * 0.3 }}
          >
            {slot.node}
          </motion.div>
        </motion.div>
      ))}

      {extras}
    </div>
  );
}
