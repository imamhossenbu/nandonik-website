import { Suspense } from "react";
import { CategoryGrid, CategoryGridSkeleton } from "@/components/home/CategoryGrid";
import { CustomerReviews } from "@/components/home/CustomerReviews";
import { HomeCta } from "@/components/home/HomeCta";
import { HomeFaq } from "@/components/home/HomeFaq";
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
import { getFeaturedProducts, getNewProducts } from "@/lib/api/products";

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
            <ProductSection load={getFeaturedProducts} />
          </Suspense>
        </Reveal>
      </Container>

      <Container className="mt-12 sm:mt-16">
        <div className="bg-navy relative overflow-hidden rounded-3xl px-6 py-10 text-center text-white sm:px-12 sm:py-14">
          <div className="pointer-events-none absolute -top-20 -right-16 h-64 w-64 rounded-full border-2 border-gold/30" />
          <div className="pointer-events-none absolute -bottom-24 -left-10 h-56 w-56 rounded-full bg-gold/10" />
          <p className="text-gold font-latin text-sm font-semibold tracking-widest">CASH ON DELIVERY</p>
          <h2 className="mt-2 text-2xl font-bold sm:text-4xl">অগ্রিম টাকা লাগবে না — পণ্য হাতে পেয়ে পেমেন্ট করুন</h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-white/75 sm:text-base">ঢাকার ভেতরে ডেলিভারি ৳60, ঢাকার বাইরে ৳120। অর্ডারের পর আমাদের প্রতিনিধি ফোন করে নিশ্চিত করবেন।</p>
        </div>
      </Container>

      <Container className="mt-12 sm:mt-16">
        <Reveal>
          <SectionHeading title="নতুন পণ্য" subtitle="সদ্য যোগ হওয়া কালেকশন" href="/shop" />
          <Suspense fallback={<ProductGridSkeleton count={4} />}>
            <ProductSection load={getNewProducts} />
          </Suspense>
        </Reveal>
      </Container>

      <Container className="mt-14 sm:mt-20">
        <CustomerReviews reviews={REVIEWS} />
      </Container>

      <Container className="mt-14 sm:mt-20">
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
