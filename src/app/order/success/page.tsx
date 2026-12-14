import type { Metadata } from "next";
import { OrderSuccess } from "@/components/checkout/OrderSuccess";
import { Container } from "@/components/ui/Container";

export const metadata: Metadata = { title: "অর্ডার সম্পন্ন — Nandonik" };

export default function OrderSuccessPage() {
  return (
    <Container className="py-10">
      <OrderSuccess />
    </Container>
  );
}
