import { ProductGrid } from "@/components/product/ProductGrid";
import type { Product } from "@/types";
import { ProductRail } from "./ProductRail";

export async function ProductSection({ load, limit = 8, rail }: { load: () => Promise<Product[]>; limit?: number; rail?: string }) {
  const products = (await load()).slice(0, limit);
  return rail ? <ProductRail products={products} label={rail} /> : <ProductGrid products={products} />;
}
