"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useEffectEvent, useRef, useState, type RefObject } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils/cn";

interface Props {
  open: boolean;
  onClose: () => void;
  /** The element that opened it; clicks there are its own business. */
  anchor: RefObject<HTMLElement | null>;
  label: string;
  align?: "left" | "right";
  className?: string;
  children: React.ReactNode;
}

const isPhone = () => typeof window.matchMedia === "function" && window.matchMedia("(max-width: 639px)").matches;

/** A small window under its button; on a phone it comes up from the bottom of the screen instead. */
export function Pop({ open, onClose, anchor, label, align = "left", className, children }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const [phone, setPhone] = useState(false);
  const [was, setWas] = useState(false);
  if (open !== was) {
    setWas(open);
    if (open) setPhone(isPhone());
  }
  const close = useEffectEvent(onClose);

  useEffect(() => {
    if (!open) return;
    const returnTo = anchor.current;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.stopPropagation();
      close();
      returnTo?.focus();
    };
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!box.current?.contains(t) && !returnTo?.contains(t)) close();
    };
    // Before the dialog this may stand in, so Escape closes only the top layer.
    document.addEventListener("keydown", onKey, true);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey, true);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open, anchor]);

  const panel = (
    <motion.div
      key="panel"
      ref={box}
      role="dialog"
      aria-label={label}
      initial={phone ? { y: "100%" } : { opacity: 0, y: -8, scale: 0.97 }}
      animate={phone ? { y: 0 } : { opacity: 1, y: 0, scale: 1 }}
      exit={phone ? { y: "100%" } : { opacity: 0, y: -8, scale: 0.97 }}
      transition={phone ? { type: "spring", stiffness: 420, damping: 40 } : { duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        "bg-white p-4",
        phone ? "pb-safe fixed inset-x-0 bottom-0 z-[75] max-h-[85dvh] overflow-y-auto rounded-t-3xl" : cn("shadow-pop absolute top-full z-40 mt-2 w-max rounded-2xl ring-1 ring-black/5", align === "right" ? "right-0 origin-top-right" : "left-0 origin-top-left"),
        className,
      )}
    >
      {phone && <div aria-hidden className="mx-auto mb-3 h-1 w-10 rounded-full bg-gray-200" />}
      {children}
      {phone && <div className="h-4" />}
    </motion.div>
  );

  if (!phone) return <AnimatePresence>{open && panel}</AnimatePresence>;
  return createPortal(
    <AnimatePresence>
      {open && <motion.div key="shade" aria-hidden initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[74] bg-black/35" />}
      {open && panel}
    </AnimatePresence>,
    document.body,
  );
}
