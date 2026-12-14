import { formatPrice } from "@/lib/utils/format";

export const PRICE_PRESETS: { label: string; min?: number; max?: number }[] = [
  { label: "৳500 এর নিচে", max: 500 },
  { label: "৳500 – ৳1,000", min: 500, max: 1000 },
  { label: "৳1,000 এর বেশি", min: 1000 },
];

export function priceLabel(min?: number, max?: number): string | null {
  if (min !== undefined && max !== undefined) return `${formatPrice(min)} – ${formatPrice(max)}`;
  if (min !== undefined) return `${formatPrice(min)} থেকে`;
  if (max !== undefined) return `${formatPrice(max)} পর্যন্ত`;
  return null;
}
