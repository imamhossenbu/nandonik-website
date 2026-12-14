"use client";

import { Search } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { SearchBar } from "@/components/layout/SearchBar";
import { Container } from "@/components/ui/Container";
import { EmptyState } from "@/components/ui/EmptyState";
import { CATEGORIES } from "@/data/categories";
import { facetsFor, productsFor } from "@/lib/api/products";
import { parseProductQuery } from "@/lib/utils/catalog";
import { ShopView } from "./ShopView";

type Props = { kind: "shop" } | { kind: "search" } | { kind: "category"; slug: string };

/**
 * Shop, search and category listings. Filters are read from the URL in the browser,
 * so these pages also work as plain files on a static host (GitHub Pages).
 */
export function CatalogResults(props: Props) {
  const sp = useSearchParams();
  const current = parseProductQuery(Object.fromEntries(sp.entries()));

  if (props.kind === "category") {
    const category = CATEGORIES.find((c) => c.slug === props.slug);
    if (!category) return null;
    const { category: _ignored, ...rest } = current;
    void _ignored;
    return (
      <ShopView
        title={category.name}
        products={productsFor({ ...rest, category: category.slug })}
        categories={CATEGORIES}
        facets={facetsFor({ category: category.slug })}
        basePath={`/category/${category.slug}`}
        current={rest}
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
      products={productsFor(current)}
      categories={CATEGORIES}
      facets={facetsFor({ q: current.q, category: current.category })}
      basePath={props.kind === "search" ? "/search" : "/shop"}
      current={current}
    />
  );
}
