"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { formatPrice } from "@/lib/utils/format";
import type { Product } from "@/types";

interface Props {
  product: Product;
  selectedId: string | null;
  onSelect: (variantId: string) => void;
}

export function VariantPicker({ product, selectedId, onSelect }: Props) {
  if (product.variants.length === 0) return null;
  const isColor = product.variantType === "color";
  const selected = product.variants.find((v) => v.id === selectedId);

  return (
    <div>
      <p className="text-navy mb-2.5 text-sm font-semibold">
        {isColor ? "রং" : "সাইজ"}: <span className="font-normal text-gray-600">{selected?.label}</span>
      </p>
      <div role="radiogroup" aria-label={isColor ? "রং বাছাই করুন" : "সাইজ বাছাই করুন"} className="flex flex-wrap gap-2.5">
        {product.variants.map((v) => {
          const checked = v.id === selectedId;
          const out = v.stock <= 0;
          return (
            <button
              key={v.id}
              type="button"
              role="radio"
              aria-checked={checked}
              disabled={out}
              onClick={() => onSelect(v.id)}
              className={cn(
                "relative inline-flex min-h-11 items-center gap-2 rounded-full border-2 px-4 text-sm font-medium transition",
                checked ? "border-navy bg-navy text-white shadow-md" : "border-navy/15 bg-white text-navy hover:border-navy/40",
                out && "cursor-not-allowed border-dashed opacity-55 hover:border-navy/15",
              )}
            >
              {isColor && v.colorHex && (
                <span className="grid h-5 w-5 place-items-center rounded-full ring-1 ring-black/10" style={{ backgroundColor: v.colorHex }}>
                  {checked && <Check className="h-3 w-3 text-white mix-blend-difference" />}
                </span>
              )}
              {v.label}
              {!isColor && <span className={cn("text-xs", checked ? "text-gold-light" : "text-gray-500")}>{formatPrice(v.price)}</span>}
              {out && <span className="text-[11px] text-rose-500">স্টক শেষ</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}
