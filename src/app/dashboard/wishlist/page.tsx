import type { Metadata } from "next";
import { Suspense } from "react";
import { DashHeader } from "@/components/dashboard/DashHeader";
import { ProductGridSkeleton } from "@/components/product/ProductGrid";
import { WishlistView } from "@/components/wishlist/WishlistView";
import { getProducts } from "@/lib/api/products";

export const metadata: Metadata = { title: "উইশলিস্ট" };

async function Saved() {
  return <WishlistView products={await getProducts()} />;
}

export default function DashboardWishlistPage() {
  return (
    <>
      <DashHeader title="উইশলিস্ট" subtitle="পছন্দের পণ্যগুলো এখানে জমা থাকে — সময় হলে কার্টে নিন।" />
      <Suspense fallback={<ProductGridSkeleton count={3} />}>
        <Saved />
      </Suspense>
    </>
  );
}
