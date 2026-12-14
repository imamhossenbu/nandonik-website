import type { Metadata } from "next";
import { Search } from "lucide-react";
import { Suspense } from "react";
import { SearchBar } from "@/components/layout/SearchBar";
import { ShopView, ShopViewSkeleton } from "@/components/shop/ShopView";
import { Container } from "@/components/ui/Container";
import { EmptyState } from "@/components/ui/EmptyState";
import { getCategories } from "@/lib/api/categories";
import { getProductFacets, getProducts } from "@/lib/api/products";
import { parseProductQuery } from "@/lib/utils/catalog";

export const metadata: Metadata = { title: "খুঁজুন — নান্দনিক" };

async function Results({ searchParams }: { searchParams: PageProps<"/search">["searchParams"] }) {
  const current = parseProductQuery(await searchParams);
  if (!current.q) {
    return (
      <Container className="max-w-xl py-10">
        <SearchBar autoFocus />
        <EmptyState icon={Search} title="কী খুঁজছেন?" description="পণ্যের নাম বা ক্যাটাগরি লিখে খুঁজুন — বাংলা, English বা Banglish — যেমন: আতর, modhu, umbrella।" />
      </Container>
    );
  }
  const [products, categories, facets] = await Promise.all([getProducts(current), getCategories(), getProductFacets({ q: current.q, category: current.category })]);
  return (
    <ShopView
      title={`“${current.q}” এর ফলাফল`}
      products={products}
      categories={categories}
      facets={facets}
      basePath="/search"
      current={current}
    />
  );
}

export default function SearchPage({ searchParams }: PageProps<"/search">) {
  return (
    <Suspense fallback={<ShopViewSkeleton />}>
      <Results searchParams={searchParams} />
    </Suspense>
  );
}
