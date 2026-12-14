import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ShopView, ShopViewSkeleton } from "@/components/shop/ShopView";
import { CATEGORIES } from "@/data/categories";
import { getCategories, getCategoryBySlug } from "@/lib/api/categories";
import { getProductFacets, getProducts } from "@/lib/api/products";
import { parseProductQuery } from "@/lib/utils/catalog";

export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/category/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const name = CATEGORIES.find((c) => c.slug === slug)?.name;
  return { title: name ? `${name} — Nandonik` : "Nandonik" };
}

async function Results({ params, searchParams }: PageProps<"/category/[slug]">) {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) notFound();
  const { category: _ignored, ...current } = parseProductQuery(await searchParams);
  void _ignored;
  const [products, categories, facets] = await Promise.all([
    getProducts({ ...current, category: slug }),
    getCategories(),
    getProductFacets({ category: slug }),
  ]);
  return (
    <ShopView
      title={category.name}
      products={products}
      categories={categories}
      facets={facets}
      basePath={`/category/${slug}`}
      current={current}
      lockCategory
    />
  );
}

export default function CategoryPage(props: PageProps<"/category/[slug]">) {
  return (
    <Suspense fallback={<ShopViewSkeleton />}>
      <Results {...props} />
    </Suspense>
  );
}
