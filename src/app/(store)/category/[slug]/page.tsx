import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CatalogResults } from "@/components/shop/CatalogResults";
import { ShopViewSkeleton } from "@/components/shop/ShopBones";
import { getCategories, getCategoryBySlug } from "@/lib/api/categories";

export async function generateStaticParams() {
  const slugs = (await getCategories()).map((c) => ({ slug: c.slug }));
  // Next.js needs at least one path to prerender, even for an empty shop.
  return slugs.length > 0 ? slugs : [{ slug: "none" }];
}

export async function generateMetadata({ params }: PageProps<"/category/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const name = (await getCategoryBySlug(slug))?.name;
  return { title: name ? `${name} — নান্দনিক` : "নান্দনিক" };
}

async function Listing({ params }: { params: PageProps<"/category/[slug]">["params"] }) {
  const { slug } = await params;
  if (!(await getCategoryBySlug(slug))) notFound();
  return <CatalogResults kind="category" slug={slug} />;
}

export default function CategoryPage({ params }: PageProps<"/category/[slug]">) {
  return (
    <Suspense fallback={<ShopViewSkeleton lockCategory />}>
      <Listing params={params} />
    </Suspense>
  );
}
