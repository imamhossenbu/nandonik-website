import { LogoMark, Wordmark } from "@/components/layout/LogoMark";
import { formatDate, formatNumber, formatPrice } from "@/lib/utils/format";
import type { Order, StoreSettings } from "@/types";

/** One A4 invoice, the same for the shop and the customer. */
export function InvoiceSheet({ order: o, shop }: { order: Order; shop: StoreSettings }) {
  const contact = [shop.phone, shop.email, shop.address].filter(Boolean);
  return (
    <>
      <style>{"@page { size: A4; margin: 14mm; }"}</style>
      <article className="text-ink mx-auto max-w-[210mm] rounded-2xl bg-white p-6 text-sm ring-1 ring-black/5 sm:p-10 print:max-w-none print:rounded-none print:p-0 print:ring-0">
        <header className="flex flex-wrap items-start justify-between gap-6 border-b-2 border-[#1e3a5f] pb-6">
          <div>
            <div className="text-brand flex items-center gap-2.5"><LogoMark className="h-11 w-auto" /><Wordmark className="h-8 w-auto" /></div>
            {contact.map((c) => <p key={c} className="text-muted mt-1 first-of-type:mt-3">{c}</p>)}
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold">ইনভয়েস</p>
            <p className="font-latin mt-1 font-semibold">{o.orderNumber}</p>
            <p className="text-muted">{formatDate(o.createdAt)}</p>
            {o.status === "cancelled" && <p className="mt-1 font-bold text-rose-600">বাতিল</p>}
          </div>
        </header>
        <section className="py-6">
          <p className="text-muted text-xs">প্রাপক</p>
          <p className="mt-1 text-base font-bold">{o.customerName}</p>
          <p className="font-latin">{o.phone}</p>
          <p>{o.address}, {o.upazila ? `${o.upazila}, ` : ""}{o.district}</p>
          {o.note && <p className="text-muted mt-1">নোট: {o.note}</p>}
        </section>
        <table className="w-full text-left tabular-nums">
          <thead><tr className="bg-surface print:border-y print:border-black/30 print:bg-transparent"><th className="py-2.5 pl-3 font-semibold">পণ্য</th><th className="px-2 text-right font-semibold">দাম</th><th className="px-2 text-right font-semibold">পরিমাণ</th><th className="pr-3 text-right font-semibold">মোট</th></tr></thead>
          <tbody>
            {o.items.map((i) => (
              <tr key={i.id ?? `${i.productId}-${i.variantId}`} className="break-inside-avoid border-b border-black/10"><td className="py-3 pl-3">{i.name}{i.variantLabel && <span className="text-muted"> ({i.variantLabel})</span>}</td><td className="px-2 text-right">{formatPrice(i.price)}</td><td className="px-2 text-right">{formatNumber(i.qty)}</td><td className="pr-3 text-right">{formatPrice(i.price * i.qty)}</td></tr>
            ))}
          </tbody>
        </table>
        <dl className="ml-auto mt-5 w-64 space-y-1.5 pr-3 tabular-nums">
          <div className="flex justify-between"><dt className="text-muted">সাবটোটাল</dt><dd>{formatPrice(o.subtotal)}</dd></div>
          <div className="flex justify-between"><dt className="text-muted">ডেলিভারি চার্জ</dt><dd>{formatPrice(o.deliveryCharge)}</dd></div>
          <div className="flex justify-between border-t border-black/30 pt-2 text-lg font-bold"><dt>{o.status === "delivered" ? "মোট পরিশোধ" : "মোট দিতে হবে"}</dt><dd>{formatPrice(o.total)}</dd></div>
        </dl>
        <p className="text-muted mt-8 border-t border-black/10 pt-4 text-center">পেমেন্ট: ক্যাশ অন ডেলিভারি · নান্দনিক থেকে কেনাকাটার জন্য ধন্যবাদ</p>
      </article>
    </>
  );
}
