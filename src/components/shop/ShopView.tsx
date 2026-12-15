import { PackageSearch } from "lucide-react";
import Skeleton from "react-loading-skeleton";
import { ProductGrid, ProductGridSkeleton } from "@/components/product/ProductGrid";
import { Container } from "@/components/ui/Container";
import { EmptyState } from "@/components/ui/EmptyState";
import { Pagination } from "@/components/ui/Pagination";
import { toSearchString, type Facets, type ProductQuery } from "@/lib/utils/catalog";
import { formatNumber } from "@/lib/utils/format";
import type { Category, Product } from "@/types";
import { ActiveFilters } from "./ActiveFilters";
import { MobileFilterSheet } from "./MobileFilterSheet";
import { PendingGrid } from "./PendingGrid";
import { ShopFilters } from "./ShopFilters";
import { SortSelect } from "./SortSelect";

interface Props {
  title: string;
  subtitle?: string;
  products: Product[];
  categories: Category[];
  facets: Facets;
  basePath: string;
  /** Query as it appears in the URL (without a path-derived category). */
  current: ProductQuery;
  lockCategory?: boolean;
  /** From the address bar; a page past the end shows the last one. */
  page?: number;
}

export const SHOP_PAGE = 12;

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

export function ShopView({ title, subtitle, products, categories, facets, basePath, current, lockCategory, page: asked = 1 }: Props) {
  const pages = Math.max(1, Math.ceil(products.length / SHOP_PAGE));
  const page = Math.min(asked, pages);
  const href = (n: number) => { const q = toSearchString(current); return n === 1 ? `${basePath}${q}` : `${basePath}${q}${q ? "&" : "?"}page=${n}`; };
  // Filters render client-side state seeded from `current`; key resets them when the URL changes.
  const key = JSON.stringify(current);
  return (
    <>
      <PageHeader title={title} subtitle={subtitle} />
      <Container className="mt-6 grid gap-8 lg:grid-cols-[264px_1fr]">
        <aside className="hidden lg:block">
          <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto rounded-xl bg-white p-5 ring-1 ring-navy/8">
            <ShopFilters key={key} basePath={basePath} categories={categories} facets={facets} current={current} lockCategory={lockCategory} />
          </div>
        </aside>
        <section className="min-w-0">
          <div className="mb-4 flex items-center justify-between gap-3 rounded-xl bg-white px-4 py-3 ring-1 ring-navy/8">
            <p className="text-sm text-gray-600">
              <span className="text-navy font-bold">{formatNumber(products.length)}</span>টি পণ্য পাওয়া গেছে
            </p>
            <div className="flex items-center gap-2">
              <MobileFilterSheet basePath={basePath} categories={categories} facets={facets} current={current} lockCategory={lockCategory} resultCount={products.length} />
              <SortSelect basePath={basePath} current={current} />
            </div>
          </div>
          <div className="mb-5">
            <ActiveFilters basePath={basePath} categories={categories} current={current} />
          </div>
          <PendingGrid>
            {products.length === 0 ? (
              <EmptyState icon={PackageSearch} title="কোনো পণ্য পাওয়া যায়নি" description="কিছু ফিল্টার সরিয়ে আবার চেষ্টা করুন।" actionHref={basePath} actionLabel="সব ফিল্টার মুছুন" />
            ) : (
              <>
                <ProductGrid products={products.slice((page - 1) * SHOP_PAGE, page * SHOP_PAGE)} />
                <Pagination page={page} pages={pages} href={href} className="mt-8 sm:mt-10" />
              </>
            )}
          </PendingGrid>
        </section>
      </Container>
    </>
  );
}

export function ShopViewSkeleton({ title }: { title?: string }) {
  return (
    <>
      <PageHeader title={title ?? ""} subtitle={title ? undefined : <Skeleton width={160} />} />
      <Container className="mt-6 grid gap-8 lg:grid-cols-[264px_1fr]">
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
