import type { Metadata } from "next";
import { Suspense } from "react";
import { CatalogResults } from "@/components/shop/CatalogResults";
import { ShopViewSkeleton } from "@/components/shop/ShopBones";

export const metadata: Metadata = { title: "সব পণ্য — নান্দনিক" };

export default function ShopPage() {
  return (
    <Suspense fallback={<ShopViewSkeleton title="সব পণ্য" />}>
      <CatalogResults kind="shop" />
    </Suspense>
  );
}
