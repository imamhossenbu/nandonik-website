import { ProductGrid } from "@/components/product/ProductGrid";
import type { Product } from "@/types";

export async function ProductSection({ load, limit = 8 }: { load: () => Promise<Product[]>; limit?: number }) {
  const products = (await load()).slice(0, limit);
  return <ProductGrid products={products} />;
}
