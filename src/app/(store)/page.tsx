import { Fragment, Suspense } from "react";
import { BrandStory } from "@/components/home/BrandStory";
import { CategoryGrid, CategoryGridSkeleton } from "@/components/home/CategoryGrid";
import { CollectionSpotlight } from "@/components/home/CollectionSpotlight";
import { CustomerReviews } from "@/components/home/CustomerReviews";
import { HomeCta } from "@/components/home/HomeCta";
import { HomeFaq } from "@/components/home/HomeFaq";
import { HowItWorks } from "@/components/home/HowItWorks";
import { Newsletter } from "@/components/home/Newsletter";
import { OfferSection } from "@/components/home/OfferSection";
import { HeroSlider, HeroStatic } from "@/components/home/HeroSlider";
import { ProductSection } from "@/components/home/ProductSection";
import { SectionHeading } from "@/components/home/SectionHeading";
import { TrustRow } from "@/components/home/TrustRow";
import { ProductGridSkeleton } from "@/components/product/ProductGrid";
import { Bone } from "@/components/ui/Bone";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { STORE } from "@/config/store";
import { REVIEWS, type Review } from "@/data/reviews";
import { getCategories } from "@/lib/api/categories";
import { getContent, getHomeReviews } from "@/lib/api/content";
import { getNewProducts, getProducts } from "@/lib/api/products";
import type { SiteContent } from "@/lib/content/defaults";

async function Offers({ content }: { content: SiteContent["offers"] }) {
  return <OfferSection products={await getProducts()} content={content} />;
}

async function Spotlight({ content }: { content: SiteContent["spotlight"] }) {
  const [categories, products] = await Promise.all([getCategories(), getProducts()]);
  return <CollectionSpotlight categories={categories} products={products} content={content} />;
}

/** Real reviews; the labelled samples only until there is one. */
async function Reviews({ content }: { content: SiteContent["reviews"] }) {
  const [real, products] = await Promise.all([getHomeReviews(), getProducts()]);
  const reviews: Review[] = real.map((r) => ({
    id: r.id, name: r.name, district: r.district, rating: r.rating as Review["rating"], text: r.body, productName: r.productName, productSlug: products.find((p) => p.id === r.productId)?.slug ?? "", sample: false,
  }));
  return <CustomerReviews reviews={reviews.length > 0 ? reviews : content.showSamples ? REVIEWS : []} content={content} />;
}

/** Each section by the name it has in the admin panel, which also decides the order. */
function section(key: string, c: SiteContent): React.ReactNode {
  switch (key) {
    case "hero": {
      const slides = c.hero.slides.filter((s) => s.visible).map((s, i) => ({ id: `${i}-${s.banner.src}`, image: s.banner.src, alt: s.alt, href: s.href, edges: [s.banner.edges[0], s.banner.edges[1]] as [string, string] }));
      return slides.length === 0 ? null : <Suspense fallback={<HeroStatic slides={slides} />}><HeroSlider slides={slides} /></Suspense>;
    }
    case "trust": return <TrustRow points={c.trust.points} />;
    case "categories":
      return (
        <Reveal>
          <SectionHeading title={c.categories.title} subtitle={c.categories.subtitle} />
          <Suspense fallback={<CategoryGridSkeleton />}><CategoryGrid /></Suspense>
        </Reveal>
      );
    case "offers": return <Reveal><Suspense fallback={<ProductGridSkeleton count={4} />}><Offers content={c.offers} /></Suspense></Reveal>;
    case "steps": return <Reveal><HowItWorks content={c.steps} /></Reveal>;
    case "spotlight": return <Reveal><Suspense fallback={<Bone className="aspect-[4/3] h-auto rounded-2xl lg:aspect-[21/9]" />}><Spotlight content={c.spotlight} /></Suspense></Reveal>;
    case "newest":
      return (
        <Reveal>
          <SectionHeading title={c.newest.title} subtitle={c.newest.subtitle} href="/shop" />
          <Suspense fallback={<ProductGridSkeleton count={4} />}><ProductSection load={getNewProducts} limit={Number(c.newest.count)} /></Suspense>
        </Reveal>
      );
    case "reviews": return <Suspense fallback={<Bone className="h-96 rounded-2xl" />}><Reviews content={c.reviews} /></Suspense>;
    case "story": return <Reveal><BrandStory content={c.story} /></Reveal>;
    case "faq": return <Reveal><HomeFaq content={c.faq} /></Reveal>;
    case "newsletter": return <Reveal><Newsletter content={c.newsletter} /></Reveal>;
    case "cta": return <Reveal><HomeCta content={c.cta} /></Reveal>;
    default: return null;
  }
}

export default async function Home() {
  const content = await getContent();
  const shown = content.layout.order.filter((s) => s.visible);
  return (
    <>
      <h1 className="sr-only">{STORE.name} — আতর, ছাতা ও রিচার্জেবল মিনি ফ্যান অনলাইন শপ</h1>
      {shown.map(({ key }, i) => {
        const part = section(key, content);
        // The banner fills the width; the row of promises sits close under it. An empty section leaves no gap.
        if (key === "hero") return <Fragment key={key}>{i > 0 && <div className="mt-12 sm:mt-16" />}{part}</Fragment>;
        return <Container key={key} className={`empty:hidden has-[>div:empty]:hidden ${key === "trust" || i === 0 ? "mt-4 sm:mt-6" : "mt-14 sm:mt-20"}`}>{part}</Container>;
      })}
      <div className="h-14 sm:h-20" />
    </>
  );
}
