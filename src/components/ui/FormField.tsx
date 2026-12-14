"use client";

import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils/cn";

type IconType = React.ComponentType<{ className?: string }>;

/** Shared input look: left icon slot, gold focus ring, rose when invalid. */
export const fieldCls =
  "w-full rounded-xl border border-navy/15 bg-white py-3 pr-4 text-[15px] text-navy placeholder:text-gray-400 transition duration-200 hover:border-navy/30 focus:border-gold focus:ring-4 focus:ring-gold/20 focus:outline-none aria-invalid:border-rose-400 aria-invalid:focus:ring-rose-100";

export function inputClass(hasIcon: boolean, extra?: string) {
  return cn(fieldCls, hasIcon ? "pl-11" : "pl-4", extra);
}

interface Props {
  id: string;
  label: string;
  icon?: IconType;
  /** Puts the icon at the top instead of centred (textareas). */
  iconTop?: boolean;
  error?: string;
  hint?: React.ReactNode;
  optional?: boolean;
  children: React.ReactNode;
}

export function FormField({ id, label, icon: Icon, iconTop, error, hint, optional, children }: Props) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="text-navy flex items-center gap-1.5 text-sm font-semibold">
        {label}
        {optional && <span className="text-xs font-normal text-gray-500">(ঐচ্ছিক)</span>}
      </label>
      <div className="group/field relative">
        {Icon && (
          <Icon
            className={cn(
              "pointer-events-none absolute left-4 z-[1] h-[18px] w-[18px] text-gray-500 transition-colors group-focus-within/field:text-gold",
              iconTop ? "top-3.5" : "top-1/2 -translate-y-1/2",
            )}
          />
        )}
        {children}
      </div>
      <AnimatePresence initial={false}>
        {error ? (
          <motion.p
            key="err"
            role="alert"
            initial={{ opacity: 0, y: -4, height: 0 }}
            animate={{ opacity: 1, y: 0, height: "auto" }}
            exit={{ opacity: 0, y: -4, height: 0 }}
            transition={{ duration: 0.2 }}
            className="flex items-center gap-1.5 text-sm text-rose-600"
          >
            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
            {error}
          </motion.p>
        ) : hint ? (
          <motion.div key="hint" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-xs text-gray-600">
            {hint}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
