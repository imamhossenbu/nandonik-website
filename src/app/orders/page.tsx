import type { Metadata } from "next";
import { OrdersDashboard } from "@/components/orders/OrdersDashboard";
import { PageHero } from "@/components/info/PageHero";
import { Container } from "@/components/ui/Container";

export const metadata: Metadata = { title: "আমার অর্ডার — Nandonik" };

export default function MyOrdersPage() {
  return (
    <>
      <PageHero eyebrow="MY ORDERS" title="আমার অর্ডার" intro="কবে কী কিনেছেন, কত খরচ হলো আর প্রতিটি অর্ডার এখন কোথায় — সব এক জায়গায়।" />
      <Container className="py-10 sm:py-14">
        <OrdersDashboard />
      </Container>
    </>
  );
}
