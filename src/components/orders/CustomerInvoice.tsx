"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { useFreshOrders } from "@/lib/hooks/useFreshOrders";
import { useHydrated } from "@/lib/hooks/useHydrated";
import { useShop } from "@/lib/shop-data";
import { useOrdersStore } from "@/store/orders";
import { Loading } from "@/components/ui/Bone";
import { InvoiceBones } from "./InvoiceBones";
import { InvoiceSheet } from "./InvoiceSheet";
import { PrintButton } from "./PrintButton";

/** Only orders this visitor already holds (their account's, or the ones placed on this device) can be opened. */
export function CustomerInvoice() {
  const number = useSearchParams().get("order");
  const hydrated = useHydrated();
  const { loading } = useFreshOrders();
  const { settings } = useShop();
  const order = useOrdersStore((s) => s.orders.find((o) => o.orderNumber === number));
  if (!hydrated || (loading && !order)) return <Loading><InvoiceBones /></Loading>;
  if (!order) {
    return (
      <div className="bg-surface rounded-2xl px-6 py-16 text-center">
        <p className="text-ink text-lg font-semibold">ইনভয়েসটি পাওয়া যায়নি</p>
        <p className="text-muted mt-1 text-sm">যে অ্যাকাউন্ট বা ফোন থেকে অর্ডার করেছিলেন, সেটি থেকে খুলুন।</p>
        <Link href="/orders" className="text-cta mt-4 inline-block font-medium hover:underline">আমার অর্ডার</Link>
      </div>
    );
  }
  return (
    <>
      <div className="mx-auto mb-5 flex max-w-[210mm] flex-wrap items-center justify-between gap-3 print:hidden">
        <Link href="/orders" className="text-muted hover:text-ink flex items-center gap-1 text-sm"><ArrowLeft className="h-4 w-4" /> আমার অর্ডার</Link>
        <PrintButton name={order.orderNumber} />
      </div>
      <InvoiceSheet order={order} shop={settings} />
    </>
  );
}
