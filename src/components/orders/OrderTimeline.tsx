"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Check, XCircle } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { formatDate } from "@/lib/utils/format";
import type { Order, OrderStatus } from "@/types";
import { ORDER_STEPS, stepIndex } from "./status";

export function OrderTimeline({ status, history, brief }: { status: OrderStatus; history: Order["statusHistory"]; /** Without the sentences written for the buyer. */ brief?: boolean }) {
  const reduce = useReducedMotion();

  if (status === "cancelled") {
    return (
      <div className="flex items-center gap-3 rounded-xl bg-rose-50 px-4 py-3 text-rose-700 ring-1 ring-rose-200">
        <XCircle className="h-5 w-5 shrink-0" />
        <div>
          <p className="font-semibold">অর্ডারটি বাতিল হয়েছে</p>
          <p className="text-sm">কোনো প্রশ্ন থাকলে আমাদের সাথে যোগাযোগ করুন।</p>
        </div>
      </div>
    );
  }

  const current = stepIndex(status);
  const progress = current / (ORDER_STEPS.length - 1);
  const timeOf = (s: OrderStatus) => history.find((h) => h.status === s)?.at;

  return (
    <div className="relative">
      {/* Track: vertical on phones, horizontal from md. */}
      <div aria-hidden className="absolute top-5 bottom-5 left-5 w-0.5 -translate-x-1/2 bg-navy/10 md:top-5 md:right-[12.5%] md:bottom-auto md:left-[12.5%] md:h-0.5 md:w-auto md:translate-x-0" />
      <motion.div
        aria-hidden
        initial={reduce ? false : { scaleY: 0 }}
        animate={{ scaleY: 1 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        style={{ height: `calc((100% - 2.5rem) * ${progress})` }}
        className="absolute top-5 left-5 w-0.5 origin-top -translate-x-1/2 bg-emerald-500 md:hidden"
      />
      <motion.div
        aria-hidden
        initial={reduce ? false : { scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        style={{ width: `${75 * progress}%` }}
        className="absolute top-5 left-[12.5%] hidden h-0.5 origin-left bg-emerald-500 md:block"
      />
      <ol className="relative grid gap-5 md:grid-cols-4 md:gap-2">
        {ORDER_STEPS.map((step, i) => {
          const state = i < current ? "done" : i === current ? "current" : "todo";
          const Icon = step.icon;
          const at = timeOf(step.status);
          return (
            <motion.li
              key={step.status}
              data-state={state}
              aria-current={state === "current" ? "step" : undefined}
              initial={reduce ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + i * 0.1, duration: 0.4 }}
              className="flex items-start gap-3 md:flex-col md:items-center md:text-center"
            >
              <span
                className={cn(
                  "relative grid h-10 w-10 shrink-0 place-items-center rounded-full ring-4 ring-white transition-colors",
                  state === "done" && "bg-emerald-500 text-white",
                  state === "current" && "bg-navy text-white",
                  state === "todo" && "bg-gray-100 text-gray-500",
                )}
              >
                {state === "current" && !reduce && <span className="bg-navy/30 absolute inset-0 animate-ping rounded-full" />}
                {state === "done" ? <Check className="h-5 w-5" strokeWidth={3} /> : <Icon className="relative h-5 w-5" />}
              </span>
              <div className="min-w-0 pt-1 md:pt-0">
                <p className={cn("text-sm font-semibold", state === "todo" ? "text-gray-500" : "text-navy")}>{step.label}</p>
                {!brief && <p className="text-xs text-gray-600">{step.desc}</p>}
                {at && <p className="mt-0.5 text-xs text-gray-500">{formatDate(at, true)}</p>}
              </div>
            </motion.li>
          );
        })}
      </ol>
    </div>
  );
}
