"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { HeroMotion as Kind } from "@/data/hero-slides";

/** Light line-art motion behind the product photos: scent rising, honey dripping, rain falling, wind blowing. */
export function HeroMotion({ kind, color }: { kind: Kind; color: string }) {
  const reduce = useReducedMotion();
  if (reduce) return null;
  const common = { stroke: color, fill: "none", strokeLinecap: "round" as const };

  if (kind === "scent") {
    return (
      <svg aria-hidden viewBox="0 0 400 400" className="absolute -inset-[18%] h-[136%] w-[136%]">
        {[90, 170, 250, 320].map((x, i) => (
          <motion.path
            key={x}
            d={`M${x} 380 C ${x - 40} 310, ${x + 40} 250, ${x} 180 S ${x - 30} 80, ${x + 10} 20`}
            {...common}
            strokeWidth={2}
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: [0, 1, 1], opacity: [0, 0.45, 0] }}
            transition={{ duration: 4.5, delay: i * 0.9, repeat: Infinity, ease: "easeInOut" }}
          />
        ))}
      </svg>
    );
  }

  if (kind === "honey") {
    return (
      <svg aria-hidden viewBox="0 0 400 400" className="absolute -inset-[18%] h-[136%] w-[136%]">
        {[
          [70, 70],
          [118, 98],
          [70, 126],
          [300, 290],
          [348, 318],
        ].map(([cx, cy], i) => (
          <motion.path
            key={i}
            d={`M${cx} ${cy - 26} l22 13 v26 l-22 13 l-22 -13 v-26 z`}
            {...common}
            strokeWidth={1.6}
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 0.5 }}
            transition={{ duration: 1.4, delay: 0.3 + i * 0.25, ease: "easeOut" }}
          />
        ))}
        {[200, 250].map((x, i) => (
          <motion.ellipse
            key={x}
            cx={x}
            rx={6}
            ry={9}
            fill={color}
            initial={{ cy: 10, opacity: 0 }}
            animate={{ cy: [10, 390], opacity: [0, 0.55, 0] }}
            transition={{ duration: 3.2, delay: 0.8 + i * 1.6, repeat: Infinity, ease: "easeIn" }}
          />
        ))}
      </svg>
    );
  }

  if (kind === "rain") {
    return (
      <svg aria-hidden viewBox="0 0 400 400" className="absolute -inset-[18%] h-[136%] w-[136%]">
        {Array.from({ length: 16 }, (_, i) => {
          const x = 20 + ((i * 53) % 380);
          return (
            <motion.line
              key={i}
              x1={x}
              x2={x - 10}
              y1={0}
              y2={26}
              {...common}
              strokeWidth={1.6}
              initial={{ y: -40, opacity: 0 }}
              animate={{ y: [-40, 420], opacity: [0, 0.5, 0.5, 0] }}
              transition={{ duration: 1.6, delay: (i % 8) * 0.22, repeat: Infinity, ease: "linear" }}
            />
          );
        })}
      </svg>
    );
  }

  return (
    <svg aria-hidden viewBox="0 0 400 400" className="absolute -inset-[18%] h-[136%] w-[136%]">
      {[80, 150, 230, 300].map((y, i) => (
        <motion.path
          key={y}
          d={`M0 ${y} C 80 ${y - 20}, 140 ${y + 20}, 220 ${y} S 340 ${y - 16}, 360 ${y - 40} q 10 -18 -6 -22`}
          {...common}
          strokeWidth={2}
          initial={{ pathLength: 0, opacity: 0, x: -30 }}
          animate={{ pathLength: [0, 1, 1], opacity: [0, 0.5, 0], x: [-30, 0, 30] }}
          transition={{ duration: 3, delay: i * 0.6, repeat: Infinity, ease: "easeInOut" }}
        />
      ))}
    </svg>
  );
}
