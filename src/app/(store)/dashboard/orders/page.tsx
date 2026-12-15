import type { Metadata } from "next";
import { DashHeader } from "@/components/dashboard/DashHeader";
import { OrdersDashboard } from "@/components/orders/OrdersDashboard";

export const metadata: Metadata = { title: "আমার অর্ডার" };

export default function DashboardOrdersPage() {
  return (
    <>
      <DashHeader title="আমার অর্ডার" subtitle="কবে কী কিনেছেন আর প্রতিটি অর্ডার এখন কোথায় — সব এক জায়গায়।" />
      <OrdersDashboard />
    </>
  );
}
