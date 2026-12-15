import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { MapPin, MessageSquareText, Phone, Printer } from "lucide-react";
import { AdminPage, PageSkeleton, Panel } from "@/components/admin/AdminPage";
import { OrderActions } from "@/components/admin/OrderActions";
import { OrderEditor } from "@/components/admin/OrderEditor";
import { OrderNote } from "@/components/admin/OrderNote";
import { StatusPill } from "@/components/admin/StatusPill";
import { OrderTimeline } from "@/components/orders/OrderTimeline";
import { WhatsAppIcon } from "@/components/ui/BrandIcons";
import { buttonClasses } from "@/components/ui/Button";
import { getOrderForAdmin } from "@/lib/admin/orders";
import { formatDate, formatNumber, formatPrice } from "@/lib/utils/format";

export const metadata: Metadata = { title: "অর্ডারের বিস্তারিত" };

async function OrderView({ params }: { params: PageProps<"/admin/orders/[id]">["params"] }) {
  const o = await getOrderForAdmin((await params).id);
  if (!o) notFound();
  const editable = o.status === "pending" || o.status === "confirmed";
  const hello = `আসসালামু আলাইকুম ${o.customerName}, নান্দনিক থেকে বলছি। আপনার অর্ডার ${o.orderNumber} (${formatPrice(o.total)}) নিয়ে কথা বলতে চাই।`;

  const items = (
    <>
      <ul className="space-y-3">
        {o.items.map((i) => (
          <li key={i.id} className="flex items-center gap-3">
            <span className="bg-surface relative h-12 w-12 shrink-0 overflow-hidden rounded-lg"><Image src={i.image} alt="" fill sizes="48px" className="object-cover" /></span>
            <span className="min-w-0 flex-1 text-sm">
              <span className="text-ink block font-medium">{i.name}</span>
              <span className="text-muted text-xs">{i.variantLabel && `${i.variantLabel} · `}{formatNumber(i.qty)} × {formatPrice(i.price)}</span>
            </span>
            <span className="text-ink text-sm font-semibold tabular-nums">{formatPrice(i.price * i.qty)}</span>
          </li>
        ))}
      </ul>
      <dl className="mt-4 space-y-1.5 border-t border-black/5 pt-3 text-sm tabular-nums">
        <div className="text-muted flex justify-between"><dt>সাবটোটাল</dt><dd>{formatPrice(o.subtotal)}</dd></div>
        <div className="text-muted flex justify-between"><dt>ডেলিভারি চার্জ</dt><dd>{formatPrice(o.deliveryCharge)}</dd></div>
        <div className="text-ink flex justify-between text-base font-bold"><dt>মোট (ক্যাশ অন ডেলিভারি)</dt><dd>{formatPrice(o.total)}</dd></div>
      </dl>
    </>
  );

  return (
    <AdminPage
      back={{ href: "/admin/orders", label: "সব অর্ডার" }}
      title={<span className="flex flex-wrap items-center gap-3"><span className="font-latin">{o.orderNumber}</span><StatusPill status={o.status} /></span>}
      actions={<Link href={`/admin/orders/${o.id}/invoice`} className={buttonClasses({ variant: "outline", size: "sm" })}><Printer className="h-4 w-4" /> ইনভয়েস</Link>}
    >
      <p className="text-muted -mt-3 text-sm">{formatDate(o.createdAt, true)} · {o.isMember ? "অ্যাকাউন্ট থেকে" : "গেস্ট অর্ডার"}</p>
      <div className="grid items-start gap-4 lg:grid-cols-[1.7fr_1fr]">
        <div className="space-y-4">
          <Panel>
            <OrderTimeline status={o.status} history={o.statusHistory ?? []} />
            {o.status === "cancelled" && o.cancelReason && <p className="text-muted mt-3 text-sm">বাতিলের কারণ: <span className="text-ink">{o.cancelReason}</span></p>}
          </Panel>
          <Panel title="পণ্য">{editable ? <OrderEditor order={o}>{items}</OrderEditor> : items}</Panel>
        </div>
        {/* First on a phone: calling and confirming is what the owner came for. */}
        <div className="space-y-4 max-lg:order-first">
          {o.status !== "delivered" && o.status !== "cancelled" && <Panel title="পরের কাজ"><OrderActions key={o.status} id={o.id} status={o.status} /></Panel>}
          <Panel title="ক্রেতা">
            <p className="text-ink font-semibold">{o.customerName}</p>
            <p className="text-muted mt-2 flex gap-2 text-sm"><MapPin className="mt-0.5 h-4 w-4 shrink-0" />{o.address}, {o.upazila ? `${o.upazila}, ` : ""}{o.district}</p>
            {o.note && <p className="mt-3 flex gap-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-900"><MessageSquareText className="mt-0.5 h-4 w-4 shrink-0" />{o.note}</p>}
            <div className="mt-4 grid grid-cols-2 gap-2">
              <a href={`tel:${o.phone}`} className={buttonClasses({ variant: "cta", size: "sm", className: "font-latin h-10" })}><Phone className="h-4 w-4" /> {o.phone}</a>
              <a href={`https://wa.me/88${o.phone}?text=${encodeURIComponent(hello)}`} target="_blank" rel="noopener noreferrer" className={buttonClasses({ variant: "outline", size: "sm", className: "h-10" })}><WhatsAppIcon className="h-4 w-4" /> WhatsApp</a>
            </div>
            <p className="text-muted mt-3 text-xs">
              {o.earlier.total === 0 ? "এই নম্বর থেকে এটিই একমাত্র অর্ডার" : <>এই নম্বর থেকে আরও {formatNumber(o.earlier.total)}টি অর্ডার: {formatNumber(o.earlier.delivered)}টি ডেলিভারড, {formatNumber(o.earlier.cancelled)}টি বাতিল · <Link href={`/admin/orders?q=${o.phone}`} className="text-cta hover:underline">দেখুন</Link></>}
            </p>
          </Panel>
          <Panel title="নিজের নোট"><OrderNote id={o.id} note={o.adminNote} /></Panel>
        </div>
      </div>
    </AdminPage>
  );
}

export default function AdminOrderPage({ params }: PageProps<"/admin/orders/[id]">) {
  return <Suspense fallback={<PageSkeleton />}><OrderView params={params} /></Suspense>;
}
