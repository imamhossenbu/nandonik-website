"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { useId, useState } from "react";
import { cn } from "@/lib/utils/cn";

const EASE = [0.22, 1, 0.36, 1] as const;

export function Faq({ items, title = "সাধারণ প্রশ্ন" }: { items: { q: string; a: string }[]; title?: string }) {
  const [open, setOpen] = useState<number | null>(0);
  const reduce = useReducedMotion();
  const uid = useId();

  return (
    <section>
      <h2 className="text-navy mb-5 text-2xl font-bold">{title}</h2>
      <div className="divide-y divide-navy/8 overflow-hidden rounded-2xl bg-white ring-1 ring-navy/8">
        {items.map(({ q, a }, i) => {
          const isOpen = open === i;
          const panelId = `${uid}-p${i}`;
          return (
            <div key={q} className={cn("transition-colors duration-300", isOpen && "bg-cream/40")}>
              <h3>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpen(isOpen ? null : i)}
                  className="text-navy flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left font-semibold transition-colors hover:bg-cream/60"
                >
                  {q}
                  <motion.span
                    aria-hidden
                    animate={{ rotate: isOpen ? 180 : 0 }}
                    transition={{ duration: reduce ? 0 : 0.3, ease: EASE }}
                    className={cn("grid h-7 w-7 shrink-0 place-items-center rounded-full transition-colors", isOpen ? "bg-gold text-white" : "bg-cream text-gold")}
                  >
                    <ChevronDown className="h-4 w-4" />
                  </motion.span>
                </button>
              </h3>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    id={panelId}
                    key="panel"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: reduce ? 0 : 0.35, ease: EASE }}
                    className="overflow-hidden"
                  >
                    <motion.p
                      initial={{ y: -6 }}
                      animate={{ y: 0 }}
                      transition={{ duration: reduce ? 0 : 0.35, ease: EASE }}
                      className="px-5 pb-5 leading-relaxed text-gray-600"
                    >
                      {a}
                    </motion.p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </section>
  );
}
