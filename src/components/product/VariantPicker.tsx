"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { formatPrice } from "@/lib/utils/format";
import { colorOf, shopColors, shopSizes, sizeOf } from "@/lib/utils/variants";
import type { Product } from "@/types";

interface Props {
  product: Product;
  selectedId: string | null;
  onSelect: (variantId: string) => void;
}

interface Choice {
  name: string;
  hex?: string;
  price?: number;
  /** What choosing it selects; null when it cannot be bought. */
  variantId: string | null;
  /** Said when it cannot be bought. */
  note?: string;
}

function Group({ title, label, choices, selected, onSelect }: { title: string; label: string; choices: Choice[]; selected?: string; onSelect: (variantId: string) => void }) {
  return (
    <div>
      <p className="text-ink mb-2.5 text-sm font-semibold">
        {title}: <span className="font-normal text-gray-600">{selected}</span>
      </p>
      <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2.5">
        {choices.map((c) => {
          const checked = c.name === selected;
          const out = c.variantId === null;
          return (
            <button
              key={c.name}
              type="button"
              role="radio"
              aria-checked={checked}
              disabled={out}
              onClick={() => c.variantId && onSelect(c.variantId)}
              className={cn(
                "relative inline-flex min-h-12 items-center gap-2 rounded-xl border px-4 text-[15px] font-medium transition",
                checked ? "border-ink bg-white text-ink ring-1 ring-ink" : "border-hairline bg-white text-ink hover:border-ink/50",
                out && "cursor-not-allowed border-dashed opacity-55 hover:border-hairline",
              )}
            >
              {c.hex && (
                <span className="grid h-5 w-5 place-items-center rounded-full ring-1 ring-black/10" style={{ backgroundColor: c.hex }}>
                  {checked && <Check className="h-3 w-3 text-white mix-blend-difference" />}
                </span>
              )}
              {c.name}
              {c.price !== undefined && <span className="text-muted text-sm">{formatPrice(c.price)}</span>}
              {out && <span className="text-xs text-rose-500">{c.note ?? "স্টক শেষ"}</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** Colour first, then size: the sizes shown are those of the chosen colour. */
export function VariantPicker({ product, selectedId, onSelect }: Props) {
  if (product.variants.length === 0) return null;
  const selected = product.variants.find((v) => v.id === selectedId);
  const color = selected && colorOf(product, selected);
  const size = selected && sizeOf(product, selected);
  const inStock = product.variants.filter((v) => v.stock > 0);

  const colors = shopColors(product).map((c): Choice => {
    const can = c.variants.filter((v) => v.stock > 0);
    // The same size in the other colour when there is one.
    return { name: c.name, hex: c.hex, variantId: (can.find((v) => sizeOf(product, v) === size) ?? can[0])?.id ?? null };
  });
  const sizes = shopSizes(product).map((name): Choice => {
    const here = (v: (typeof inStock)[number]) => sizeOf(product, v) === name && colorOf(product, v) === color;
    const exists = product.variants.find(here);
    return { name, price: exists?.price, variantId: inStock.find(here)?.id ?? null, note: exists ? undefined : "এই রঙে নেই" };
  });

  return (
    <div className="space-y-5">
      {colors.length > 0 && <Group title="রং" label="রং বাছাই করুন" choices={colors} selected={color} onSelect={onSelect} />}
      {sizes.length > 0 && <Group title="সাইজ" label="সাইজ বাছাই করুন" choices={sizes} selected={size} onSelect={onSelect} />}
    </div>
  );
}
