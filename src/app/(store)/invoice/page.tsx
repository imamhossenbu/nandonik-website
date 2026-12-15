import type { Metadata } from "next";
import { Suspense } from "react";
import { CustomerInvoice } from "@/components/orders/CustomerInvoice";
import { Container } from "@/components/ui/Container";

export const metadata: Metadata = { title: "ইনভয়েস — নান্দনিক", robots: { index: false } };

export default function InvoicePage() {
  return (
    <Container className="py-8 print:max-w-none print:p-0">
      <Suspense fallback={<div className="bg-surface h-[60vh] animate-pulse rounded-2xl" />}><CustomerInvoice /></Suspense>
    </Container>
  );
}
