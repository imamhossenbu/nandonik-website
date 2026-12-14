import type { Metadata } from "next";
import { Suspense } from "react";
import { ShopView, ShopViewSkeleton } from "@/components/shop/ShopView";
import { getCategories } from "@/lib/api/categories";
import { getProductFacets, getProducts } from "@/lib/api/products";
import { parseProductQuery } from "@/lib/utils/catalog";

export const metadata: Metadata = { title: "সব পণ্য — Nandonik" };

async function Results({ searchParams }: { searchParams: PageProps<"/shop">["searchParams"] }) {
  const current = parseProductQuery(await searchParams);
  const [products, categories, facets] = await Promise.all([getProducts(current), getCategories(), getProductFacets({ q: current.q, category: current.category })]);
  return <ShopView title="সব পণ্য" products={products} categories={categories} facets={facets} basePath="/shop" current={current} />;
}

export default function ShopPage({ searchParams }: PageProps<"/shop">) {
  return (
    <Suspense fallback={<ShopViewSkeleton title="সব পণ্য" />}>
      <Results searchParams={searchParams} />
    </Suspense>
  );
}
