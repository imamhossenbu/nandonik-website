import type { Metadata } from "next";
import { Suspense } from "react";
import { ProductGridSkeleton } from "@/components/product/ProductGrid";
import { Container } from "@/components/ui/Container";
import { WishlistView } from "@/components/wishlist/WishlistView";
import { getProducts } from "@/lib/api/products";

export const metadata: Metadata = { title: "উইশলিস্ট — Nandonik" };

async function Saved() {
  return <WishlistView products={await getProducts()} />;
}

export default function WishlistPage() {
  return (
    <Container className="py-8">
      <h1 className="text-navy mb-6 text-3xl font-bold">আমার উইশলিস্ট</h1>
      <Suspense fallback={<ProductGridSkeleton count={4} />}>
        <Saved />
      </Suspense>
    </Container>
  );
}
