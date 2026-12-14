"use client";

import { Minus, Plus } from "lucide-react";
import { toBanglaDigits } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";

interface Props {
  value: number;
  min?: number;
  max: number;
  onChange: (next: number) => void;
  size?: "sm" | "md";
  className?: string;
}

export function QuantityStepper({ value, min = 1, max, onChange, size = "md", className }: Props) {
  const btn = size === "sm" ? "h-8 w-8" : "h-10 w-10";
  return (
    <div className={cn("inline-flex items-center rounded-full border border-navy/15 bg-white", className)}>
      <button
        type="button"
        aria-label="পরিমাণ কমান"
        className={cn(btn, "grid place-items-center rounded-full text-navy hover:bg-sky/60 disabled:opacity-40")}
        disabled={value <= min}
        onClick={() => onChange(value - 1)}
      >
        <Minus className="h-4 w-4" />
      </button>
      <span aria-live="polite" className={cn("min-w-8 text-center font-semibold text-navy", size === "sm" && "text-sm")}>
        {toBanglaDigits(value)}
      </span>
      <button
        type="button"
        aria-label="পরিমাণ বাড়ান"
        className={cn(btn, "grid place-items-center rounded-full text-navy hover:bg-sky/60 aria-disabled:opacity-40")}
        aria-disabled={value >= max}
        onClick={() => onChange(value + 1)}
      >
        <Plus className="h-4 w-4" />
      </button>
    </div>
  );
}
