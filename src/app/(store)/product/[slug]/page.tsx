import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import Skeleton from "react-loading-skeleton";
import { SectionHeading } from "@/components/home/SectionHeading";
import { ProductDetail } from "@/components/product/ProductDetail";
import { averageOf, summaryId } from "@/lib/reviews";
import { ProductReviews } from "@/components/product/ProductReviews";
import { ProductRail } from "@/components/home/ProductRail";
import { TrustRow } from "@/components/home/TrustRow";
import { ProductGridSkeleton } from "@/components/product/ProductGrid";
import { Container } from "@/components/ui/Container";
import { getCategories } from "@/lib/api/categories";
import { getContent, getProductReviews } from "@/lib/api/content";
import { getProductBySlug, getProducts, getRelatedProducts } from "@/lib/api/products";
import type { Product } from "@/types";

export async function generateStaticParams() {
  const slugs = (await getProducts()).map((p) => ({ slug: p.slug }));
  // Next.js needs at least one path to prerender, even for an empty shop.
  return slugs.length > 0 ? slugs : [{ slug: "none" }];
}

export async function generateMetadata({ params }: PageProps<"/product/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  return { title: product ? `${product.name} — নান্দনিক` : "নান্দনিক" };
}

async function Related({ product }: { product: Product }) {
  const related = await getRelatedProducts(product);
  if (related.length === 0) return null;
  return <ProductRail products={related} label="আপনার পছন্দ হতে পারে" />;
}

async function Detail({ params }: { params: PageProps<"/product/[slug]">["params"] }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();
  const [categories, reviews, { trust }] = await Promise.all([getCategories(), getProductReviews(product.id), getContent()]);
  const category = categories.find((c) => c.id === product.categoryId) ?? null;

  return (
    <>
      <nav aria-label="ব্রেডক্রাম্ব" className="text-muted mb-4 flex flex-wrap items-center gap-1.5 text-sm sm:mb-6">
        <Link href="/" className="hover:text-navy">হোম</Link>
        <span>/</span>
        {category && (
          <>
            <Link href={`/category/${category.slug}`} className="hover:text-navy">{category.name}</Link>
            <span>/</span>
          </>
        )}
        <span className="text-ink line-clamp-1">{product.name}</span>
      </nav>
      <ProductDetail product={product} category={category} rating={reviews.length > 0 ? { average: averageOf(reviews), count: reviews.length } : undefined} />
      <div className="mt-14 sm:mt-20">
        <TrustRow points={trust.points} />
      </div>
      <section id={summaryId} className="mt-14 scroll-mt-28 sm:mt-20">
        <SectionHeading title="রিভিউ" subtitle="যাঁরা কিনে হাতে পেয়েছেন, তাঁদের কথা" />
        <ProductReviews productId={product.id} reviews={reviews} />
      </section>
      <section className="mt-14 sm:mt-20">
        <SectionHeading title="আপনার পছন্দ হতে পারে" subtitle={category ? `${category.name} কালেকশনের আরও কিছু পণ্য` : "একই ক্যাটাগরির অন্যান্য পণ্য"} href={category ? `/category/${category.slug}` : "/shop"} />
        <Suspense fallback={<ProductGridSkeleton count={4} />}>
          <Related product={product} />
        </Suspense>
      </section>
    </>
  );
}

function DetailSkeleton() {
  return (
    <div className="grid gap-8 lg:grid-cols-[1.15fr_1fr] lg:gap-14">
      <Skeleton className="block aspect-[4/5]" borderRadius="1rem" />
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
