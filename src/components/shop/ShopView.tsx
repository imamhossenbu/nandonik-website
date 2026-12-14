import { PackageSearch } from "lucide-react";
import Skeleton from "react-loading-skeleton";
import { ProductGrid, ProductGridSkeleton } from "@/components/product/ProductGrid";
import { Container } from "@/components/ui/Container";
import { EmptyState } from "@/components/ui/EmptyState";
import type { ProductQuery } from "@/lib/utils/catalog";
import { toBanglaDigits } from "@/lib/utils/format";
import type { Category, Product } from "@/types";
import { MobileFilterSheet } from "./MobileFilterSheet";
import { ShopFilters } from "./ShopFilters";
import { SortSelect } from "./SortSelect";

interface Props {
  title: string;
  subtitle?: string;
  products: Product[];
  categories: Category[];
  basePath: string;
  /** Query as it appears in the URL (without a path-derived category). */
  current: ProductQuery;
  lockCategory?: boolean;
}

function PageHeader({ title, subtitle }: { title: string; subtitle?: React.ReactNode }) {
  return (
    <div className="bg-brand-gradient border-b border-gold/15">
      <Container className="py-8 sm:py-10">
        <h1 className="text-navy text-3xl font-bold sm:text-4xl">{title}</h1>
        {subtitle && <div className="mt-1 text-gray-600">{subtitle}</div>}
      </Container>
    </div>
  );
}

export function ShopView({ title, subtitle, products, categories, basePath, current, lockCategory }: Props) {
  // Filters render client-side state seeded from `current`; key resets them when the URL changes.
  const key = JSON.stringify(current);
  return (
    <>
      <PageHeader title={title} subtitle={subtitle} />
      <Container className="mt-6 grid gap-8 lg:grid-cols-[240px_1fr]">
        <aside className="hidden lg:block">
          <div className="sticky top-24 rounded-2xl bg-white p-5 ring-1 ring-navy/5">
            <ShopFilters key={key} basePath={basePath} categories={categories} current={current} lockCategory={lockCategory} />
          </div>
        </aside>
        <section>
          <div className="mb-5 flex items-center justify-between gap-3">
            <p className="text-sm text-gray-500">{toBanglaDigits(products.length)}টি পণ্য</p>
            <div className="flex items-center gap-2">
              <MobileFilterSheet key={key} basePath={basePath} categories={categories} current={current} lockCategory={lockCategory} />
              <SortSelect basePath={basePath} current={current} />
            </div>
          </div>
          {products.length === 0 ? (
            <EmptyState icon={PackageSearch} title="কোনো পণ্য পাওয়া যায়নি" description="অন্য ফিল্টার বা শব্দ দিয়ে চেষ্টা করুন।" actionHref="/shop" actionLabel="সব পণ্য দেখুন" />
          ) : (
            <ProductGrid products={products} />
          )}
        </section>
      </Container>
    </>
  );
}

export function ShopViewSkeleton({ title }: { title?: string }) {
  return (
    <>
      <PageHeader title={title ?? ""} subtitle={title ? undefined : <Skeleton width={160} />} />
      <Container className="mt-6 grid gap-8 lg:grid-cols-[240px_1fr]">
        <aside className="hidden lg:block">
          <Skeleton height={320} borderRadius="1rem" />
        </aside>
        <section>
          <div className="mb-5 flex justify-between">
            <Skeleton width={70} />
            <Skeleton width={160} height={40} borderRadius={9999} />
          </div>
          <ProductGridSkeleton count={8} />
        </section>
      </Container>
    </>
  );
}
