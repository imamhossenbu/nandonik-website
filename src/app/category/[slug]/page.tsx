import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CatalogResults } from "@/components/shop/CatalogResults";
import { ShopViewSkeleton } from "@/components/shop/ShopView";
import { CATEGORIES } from "@/data/categories";

export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/category/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const name = CATEGORIES.find((c) => c.slug === slug)?.name;
  return { title: name ? `${name} — নান্দনিক` : "নান্দনিক" };
}

async function Listing({ params }: { params: PageProps<"/category/[slug]">["params"] }) {
  const { slug } = await params;
  if (!CATEGORIES.some((c) => c.slug === slug)) notFound();
  return <CatalogResults kind="category" slug={slug} />;
}

export default function CategoryPage({ params }: PageProps<"/category/[slug]">) {
  return (
    <Suspense fallback={<ShopViewSkeleton />}>
      <Listing params={params} />
    </Suspense>
  );
}
