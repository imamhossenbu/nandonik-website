import { Suspense } from "react";
import { BrandStory } from "@/components/home/BrandStory";
import { CategoryGrid, CategoryGridSkeleton } from "@/components/home/CategoryGrid";
import { CollectionSpotlight } from "@/components/home/CollectionSpotlight";
import { CustomerReviews } from "@/components/home/CustomerReviews";
import { HomeCta } from "@/components/home/HomeCta";
import { HomeFaq } from "@/components/home/HomeFaq";
import { HowItWorks } from "@/components/home/HowItWorks";
import { HeroSlider, HeroStatic } from "@/components/home/HeroSlider";
import { ProductSection } from "@/components/home/ProductSection";
import { SectionHeading } from "@/components/home/SectionHeading";
import { TrustRow } from "@/components/home/TrustRow";
import { ProductGridSkeleton } from "@/components/product/ProductGrid";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { STORE } from "@/config/store";
import { HERO_SLIDES } from "@/data/hero-slides";
import { REVIEWS } from "@/data/reviews";
import { getCategories } from "@/lib/api/categories";
import { getFeaturedProducts, getNewProducts, getProducts } from "@/lib/api/products";

async function Spotlight() {
  const [categories, products] = await Promise.all([getCategories(), getProducts()]);
  return <CollectionSpotlight categories={categories} products={products} />;
}

export default function Home() {
  return (
    <>
      <h1 className="sr-only">{STORE.name} — আতর, ছাতা ও রিচার্জেবল মিনি ফ্যান অনলাইন শপ</h1>
      <Suspense fallback={<HeroStatic slides={HERO_SLIDES} />}>
        <HeroSlider slides={HERO_SLIDES} />
      </Suspense>

      <Container className="mt-4 sm:mt-6">
        <TrustRow />
      </Container>

      <Container className="mt-12 sm:mt-16">
        <Reveal>
          <SectionHeading title="ক্যাটাগরি" subtitle="আপনার প্রয়োজনীয় পণ্য বেছে নিন" />
          <Suspense fallback={<CategoryGridSkeleton />}>
            <CategoryGrid />
          </Suspense>
        </Reveal>
      </Container>

      <Container className="mt-12 sm:mt-16">
        <Reveal>
          <SectionHeading title="বিশেষ ছাড়" subtitle="সীমিত সময়ের অফার — এখনই লুফে নিন" href="/shop?sort=price_asc" />
          <Suspense fallback={<ProductGridSkeleton count={4} />}>
            <ProductSection load={getFeaturedProducts} rail="বিশেষ ছাড়" />
          </Suspense>
        </Reveal>
      </Container>

      <Container className="mt-12 sm:mt-16">
        <Reveal>
          <HowItWorks />
        </Reveal>
      </Container>

      <Container className="mt-14 sm:mt-20">
        <Reveal>
          <Suspense fallback={<div className="bg-surface aspect-[4/3] animate-pulse rounded-2xl lg:aspect-[21/9]" />}>
            <Spotlight />
          </Suspense>
        </Reveal>
      </Container>

      <Container className="mt-14 sm:mt-20">
        <Reveal>
          <SectionHeading title="নতুন পণ্য" subtitle="সদ্য যোগ হওয়া কালেকশন" href="/shop" />
          <Suspense fallback={<ProductGridSkeleton count={4} />}>
            <ProductSection load={getNewProducts} limit={4} />
          </Suspense>
        </Reveal>
      </Container>

      <Container className="mt-14 sm:mt-20">
        <CustomerReviews reviews={REVIEWS} />
      </Container>

      <Container className="mt-16 sm:mt-24">
        <Reveal>
          <BrandStory />
        </Reveal>
      </Container>

      <Container className="mt-16 sm:mt-24">
        <Reveal>
          <HomeFaq />
        </Reveal>
      </Container>

      <Container className="mt-14 mb-14 sm:mt-20 sm:mb-20">
        <Reveal>
          <HomeCta />
        </Reveal>
      </Container>
    </>
  );
}
