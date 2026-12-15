import type { Metadata } from "next";
import { Suspense } from "react";
import { CatalogResults } from "@/components/shop/CatalogResults";
import { ShopViewSkeleton } from "@/components/shop/ShopBones";

export const metadata: Metadata = { title: "খুঁজুন — নান্দনিক" };

export default function SearchPage() {
  return (
    <Suspense fallback={<ShopViewSkeleton />}>
      <CatalogResults kind="search" />
    </Suspense>
  );
}
