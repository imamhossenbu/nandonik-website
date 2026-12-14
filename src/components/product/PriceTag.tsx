import { cn } from "@/lib/utils/cn";
import { formatPrice } from "@/lib/utils/format";

interface Props {
  price: number;
  compareAtPrice?: number;
  size?: "sm" | "lg";
  className?: string;
}

export function PriceTag({ price, compareAtPrice, size = "sm", className }: Props) {
  const showCompare = compareAtPrice !== undefined && compareAtPrice > price;
  return (
    <div className={cn("flex items-baseline gap-2", className)}>
      <span className={cn("text-navy font-bold", size === "lg" ? "text-3xl" : "text-lg")}>{formatPrice(price)}</span>
      {showCompare && (
        <span className={cn("text-gray-400 line-through", size === "lg" ? "text-lg" : "text-sm")}>{formatPrice(compareAtPrice)}</span>
      )}
    </div>
  );
}
