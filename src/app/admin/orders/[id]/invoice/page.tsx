import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AdminPage } from "@/components/admin/AdminPage";
import { InvoiceSheet } from "@/components/orders/InvoiceSheet";
import { PrintButton } from "@/components/orders/PrintButton";
import { AdminInvoiceBones } from "@/components/admin/PageBones";
import { getOrderForAdmin } from "@/lib/admin/orders";
import { getSettings } from "@/lib/api/catalog";

export const metadata: Metadata = { title: "ইনভয়েস" };

async function Invoice({ params }: { params: PageProps<"/admin/orders/[id]/invoice">["params"] }) {
  const [o, shop] = await Promise.all([params.then((p) => getOrderForAdmin(p.id)), getSettings()]);
  if (!o) notFound();
  return (
    <AdminPage title="ইনভয়েস" back={{ href: `/admin/orders/${o.id}`, label: o.orderNumber }} actions={<PrintButton name={o.orderNumber} />}>
      <InvoiceSheet order={o} shop={shop} />
    </AdminPage>
  );
}

export default function InvoicePage({ params }: PageProps<"/admin/orders/[id]/invoice">) {
  return <Suspense fallback={<AdminInvoiceBones />}><Invoice params={params} /></Suspense>;
}
