"use client";

import { Heart } from "lucide-react";
import { ProductGrid, ProductGridSkeleton } from "@/components/product/ProductGrid";
import { EmptyState } from "@/components/ui/EmptyState";
import { useHydrated } from "@/lib/hooks/useHydrated";
import { useWishlistStore } from "@/store/wishlist";
import type { Product } from "@/types";

export function WishlistView({ products }: { products: Product[] }) {
  const hydrated = useHydrated();
  const ids = useWishlistStore((s) => s.ids);
  if (!hydrated) return <ProductGridSkeleton count={4} />;
  const saved = products.filter((p) => ids.includes(p.id));
  if (saved.length === 0) {
    return <EmptyState icon={Heart} title="আপনার উইশলিস্ট খালি" description="পছন্দের পণ্যে ♥ চাপুন, এখানে জমা থাকবে।" actionHref="/shop" actionLabel="পণ্য দেখুন" />;
  }
  return <ProductGrid products={saved} />;
}
