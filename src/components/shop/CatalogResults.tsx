"use client";

import { Search } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { SearchBar } from "@/components/layout/SearchBar";
import { Container } from "@/components/ui/Container";
import { EmptyState } from "@/components/ui/EmptyState";
import { useShop } from "@/lib/shop-data";
import { facetsFor, productsFor } from "@/lib/utils/listing";
import { parseProductQuery } from "@/lib/utils/catalog";
import { ShopView } from "./ShopView";

type Props = { kind: "shop" } | { kind: "search" } | { kind: "category"; slug: string };

/**
 * Shop, search and category listings. Filters are read from the URL in the browser,
 * so changing one shows its result at once.
 */
export function CatalogResults(props: Props) {
  const sp = useSearchParams();
  const shop = useShop();
  const { categories } = shop;
  const page = Math.max(1, Math.trunc(Number(sp.get("page"))) || 1);
  const current = parseProductQuery(Object.fromEntries(sp.entries()));

  if (props.kind === "category") {
    const category = categories.find((c) => c.slug === props.slug);
    if (!category) return null;
    const { category: _ignored, ...rest } = current;
    void _ignored;
    return (
      <ShopView
        title={category.name}
        products={productsFor(shop, { ...rest, category: category.slug })}
        categories={categories}
        facets={facetsFor(shop, { category: category.slug })}
        basePath={`/category/${category.slug}`}
        current={rest}
        page={page}
        lockCategory
      />
    );
  }

  if (props.kind === "search" && !current.q) {
    return (
      <Container className="max-w-xl py-10">
        <SearchBar autoFocus />
        <EmptyState icon={Search} title="কী খুঁজছেন?" description="পণ্যের নাম বা ক্যাটাগরি লিখে খুঁজুন — বাংলা, English বা Banglish — যেমন: আতর, modhu, umbrella।" />
      </Container>
    );
  }

  return (
    <ShopView
      title={props.kind === "search" ? `“${current.q}” এর ফলাফল` : "সব পণ্য"}
      products={productsFor(shop, current)}
      categories={categories}
      facets={facetsFor(shop, { q: current.q, category: current.category })}
      basePath={props.kind === "search" ? "/search" : "/shop"}
      current={current}
      page={page}
    />
  );
}
