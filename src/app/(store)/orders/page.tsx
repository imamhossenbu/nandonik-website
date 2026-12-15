import type { Metadata } from "next";
import { PageHero } from "@/components/info/PageHero";
import { OrdersDashboard } from "@/components/orders/OrdersDashboard";
import { Container } from "@/components/ui/Container";

export const metadata: Metadata = { title: "আমার অর্ডার — নান্দনিক" };

/** For guests. Members are sent to /dashboard/orders by the proxy. */
export default function GuestOrdersPage() {
  return (
    <>
      <PageHero eyebrow="MY ORDERS" title="আমার অর্ডার" intro="এই ডিভাইস থেকে গেস্ট হিসেবে করা অর্ডারগুলো এখানে থাকে।" />
      <Container className="max-w-5xl py-10 sm:py-14">
        <OrdersDashboard />
      </Container>
    </>
  );
}
