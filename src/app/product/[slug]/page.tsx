import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import Skeleton from "react-loading-skeleton";
import { SectionHeading } from "@/components/home/SectionHeading";
import { ProductDetail } from "@/components/product/ProductDetail";
import { ProductGrid, ProductGridSkeleton } from "@/components/product/ProductGrid";
import { Container } from "@/components/ui/Container";
import { CATEGORIES } from "@/data/categories";
import { PRODUCTS } from "@/data/products";
import { getProductBySlug, getRelatedProducts } from "@/lib/api/products";
import type { Product } from "@/types";

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/product/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = PRODUCTS.find((p) => p.slug === slug);
  return { title: product ? `${product.name} — নান্দনিক` : "নান্দনিক" };
}

async function Related({ product }: { product: Product }) {
  const related = await getRelatedProducts(product);
  if (related.length === 0) return null;
  return <ProductGrid products={related} />;
}

async function Detail({ params }: { params: PageProps<"/product/[slug]">["params"] }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();
  const category = CATEGORIES.find((c) => c.id === product.categoryId) ?? null;

  return (
    <>
      <nav aria-label="ব্রেডক্রাম্ব" className="mb-5 flex flex-wrap items-center gap-1.5 text-sm text-gray-500">
        <Link href="/" className="hover:text-navy">হোম</Link>
        <span>/</span>
        {category && (
          <>
            <Link href={`/category/${category.slug}`} className="hover:text-navy">{category.name}</Link>
            <span>/</span>
          </>
        )}
        <span className="text-navy line-clamp-1">{product.name}</span>
      </nav>
      <ProductDetail product={product} category={category} />
      <section className="mt-16">
        <SectionHeading title="আরও দেখুন" subtitle="একই ক্যাটাগরির অন্যান্য পণ্য" />
        <Suspense fallback={<ProductGridSkeleton count={4} />}>
          <Related product={product} />
        </Suspense>
      </section>
    </>
  );
}

function DetailSkeleton() {
  return (
    <div className="grid gap-8 lg:grid-cols-[1.1fr_1fr] lg:gap-12">
      <Skeleton className="block aspect-square" borderRadius="1.5rem" />
      <div className="space-y-4">
        <Skeleton width="30%" />
        <Skeleton height={36} />
        <Skeleton width="40%" height={32} />
        <Skeleton height={44} count={2} borderRadius={9999} />
        <Skeleton height={120} borderRadius="1rem" />
      </div>
    </div>
  );
}

export default function ProductPage({ params }: PageProps<"/product/[slug]">) {
  return (
    <Container className="pt-6 pb-24 md:pb-8">
      <Suspense fallback={<DetailSkeleton />}>
        <Detail params={params} />
      </Suspense>
    </Container>
  );
}
