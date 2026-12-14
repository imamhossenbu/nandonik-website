import type { Metadata } from "next";
import { CartPageView } from "@/components/cart/CartPageView";
import { Container } from "@/components/ui/Container";

export const metadata: Metadata = { title: "কার্ট — নান্দনিক" };

export default function CartPage() {
  return (
    <Container className="py-8">
      <h1 className="text-navy mb-6 text-3xl font-bold">আপনার কার্ট</h1>
      <CartPageView />
    </Container>
  );
}
