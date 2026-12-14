import type { Metadata } from "next";
import { CheckoutGate } from "@/components/checkout/CheckoutGate";
import { CheckoutSteps } from "@/components/checkout/CheckoutSteps";
import { Container } from "@/components/ui/Container";

export const metadata: Metadata = { title: "চেকআউট — নান্দনিক" };

export default function CheckoutPage() {
  return (
    <div className="bg-[linear-gradient(180deg,#fbf6ec_0,#ffffff_320px)]">
      <Container className="py-8 sm:py-10">
        <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-navy text-3xl font-bold sm:text-4xl">চেকআউট</h1>
            <p className="mt-1 text-gray-500">মাত্র এক ধাপ — তথ্য দিন, পণ্য হাতে পেয়ে টাকা দিন।</p>
          </div>
          <CheckoutSteps current={1} />
        </div>
        <CheckoutGate />
      </Container>
    </div>
  );
}
