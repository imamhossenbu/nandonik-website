import type { Metadata } from "next";
import { CheckoutGate } from "@/components/checkout/CheckoutGate";
import { Container } from "@/components/ui/Container";

export const metadata: Metadata = { title: "চেকআউট — Nandonik" };

export default function CheckoutPage() {
  return (
    <Container className="py-8">
      <h1 className="text-navy text-3xl font-bold">চেকআউট</h1>
      <p className="mt-1 mb-6 text-gray-500">ক্যাশ অন ডেলিভারি — পণ্য হাতে পেয়ে টাকা দিন।</p>
      <CheckoutGate />
    </Container>
  );
}
