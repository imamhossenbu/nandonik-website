import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BadgeCheck, MapPin, MessageSquareText, PackageOpen, Phone, PhoneCall, Printer, Truck, XCircle } from "lucide-react";
import { AdminPage, Panel, panel } from "@/components/admin/AdminPage";
import { CopyButton } from "@/components/admin/CopyButton";
import { OrderActions } from "@/components/admin/OrderActions";
import { OrderEditor } from "@/components/admin/OrderEditor";
import { OrderNote } from "@/components/admin/OrderNote";
import { StatusPill } from "@/components/admin/StatusPill";
import { OrderTimeline } from "@/components/orders/OrderTimeline";
import { WhatsAppIcon } from "@/components/ui/BrandIcons";
import { buttonClasses } from "@/components/ui/Button";
import { OrderBones } from "@/components/admin/PageBones";
import { courierText } from "@/lib/admin/courier";
import { getOrderForAdmin } from "@/lib/admin/orders";
import { cn } from "@/lib/utils/cn";
import { formatDate, formatNumber, formatPrice } from "@/lib/utils/format";

export const metadata: Metadata = { title: "অর্ডারের বিস্তারিত" };

/** What the owner does now, for each state of an order. */
const STEP = {
  pending: { icon: PhoneCall, title: "ফোন করে অর্ডার নিশ্চিত করুন", text: "নাম, ঠিকানা আর পণ্য মিলিয়ে নিন। ভুল থাকলে নিচে বদলানো যাবে।", tone: "bg-amber-50/70", ink: "text-amber-600" },
  confirmed: { icon: PackageOpen, title: "প্যাকেট করে কুরিয়ারে দিন", text: "ঠিকানা কপি করে কুরিয়ারে দিন, ইনভয়েস ছাপিয়ে প্যাকেটে রাখুন।", tone: "bg-sky-50/70", ink: "text-sky-600" },
  shipped: { icon: Truck, title: "ক্রেতার হাতে পৌঁছানোর অপেক্ষা", text: "পণ্য পৌঁছালে আর টাকা বুঝে পেলে সম্পন্ন করুন।", tone: "bg-indigo-50/70", ink: "text-indigo-600" },
  delivered: { icon: BadgeCheck, title: "অর্ডারটি শেষ হয়েছে", text: "পণ্য পৌঁছে গেছে। ক্রেতা এখন রিভিউ দিতে পারবেন।", tone: "bg-emerald-50/70", ink: "text-emerald-600" },
  cancelled: { icon: XCircle, title: "অর্ডারটি বাতিল হয়েছে", text: "পণ্যগুলো স্টকে ফিরে গেছে।", tone: "bg-rose-50/70", ink: "text-rose-600" },
} as const;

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

  const step = STEP[o.status];
  return (
    <AdminPage
      back={{ href: "/admin/orders", label: "সব অর্ডার" }}
      title={<span className="flex flex-wrap items-center gap-3"><span className="font-latin">{o.orderNumber}</span><StatusPill status={o.status} /></span>}
      actions={<Link href={`/admin/orders/${o.id}/invoice`} className={buttonClasses({ variant: "outline", size: "sm" })}><Printer className="h-4 w-4" /> ইনভয়েস</Link>}
    >
      <p className="text-muted -mt-3 text-sm">{formatDate(o.createdAt, true)} · {o.isMember ? "অ্যাকাউন্ট থেকে" : "গেস্ট অর্ডার"} · {formatNumber(o.items.reduce((n, i) => n + i.qty, 0))}টি পণ্য</p>

      <section aria-label="এখন কী করবেন" className={cn(panel, "overflow-hidden")}>
        <div className={cn("flex flex-wrap items-center gap-x-4 gap-y-4 p-4 sm:p-5", step.tone)}>
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white shadow-sm"><step.icon className={cn("h-6 w-6", step.ink)} strokeWidth={1.8} /></span>
          <div className="min-w-0 flex-1 basis-56">
            <h2 className="text-ink text-lg font-bold">{step.title}</h2>
            <p className="text-muted text-sm">{o.status === "cancelled" && o.cancelReason ? `কারণ: ${o.cancelReason}` : step.text}</p>
          </div>
          <OrderActions key={o.status} id={o.id} status={o.status}>
            {o.status === "pending" && <a href={`tel:${o.phone}`} className={buttonClasses({ variant: "outline", className: "bg-white" })}><Phone className="h-4 w-4" /> কল করুন</a>}
            {o.status === "confirmed" && <CopyButton text={courierText(o)} label="কুরিয়ারের জন্য কপি" className={buttonClasses({ variant: "outline", className: "bg-white" })}>কুরিয়ারের জন্য কপি</CopyButton>}
          </OrderActions>
        </div>
        {o.status !== "cancelled" && <div className="border-t border-black/5 px-4 py-5 sm:px-5"><OrderTimeline brief status={o.status} history={o.statusHistory ?? []} /></div>}
      </section>

      <div className="grid items-start gap-4 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-4">
          <Panel title="পণ্য">{editable ? <OrderEditor order={o}>{items}</OrderEditor> : items}</Panel>
          {o.status === "cancelled" && (
            <Panel title="কী কী হয়েছে">
              <ol className="space-y-2 text-sm">
                {(o.statusHistory ?? []).map((h) => <li key={h.status + h.at} className="flex items-center justify-between gap-3"><StatusPill status={h.status} /><span className="text-muted">{formatDate(h.at, true)}</span></li>)}
              </ol>
            </Panel>
          )}
          <Panel title="নিজের নোট"><OrderNote id={o.id} note={o.adminNote} /></Panel>
        </div>
        {/* Before the products on a phone: who it is comes first. */}
        <div className="space-y-4 max-lg:order-first">
          <Panel title="ক্রেতা" action={<CopyButton text={courierText(o)} label="কুরিয়ারের জন্য কপি" className="text-cta text-sm font-medium">কপি</CopyButton>}>
            <p className="text-ink text-lg font-semibold">{o.customerName}</p>
            <p className="text-muted mt-1.5 flex gap-2 text-sm"><MapPin className="mt-0.5 h-4 w-4 shrink-0" /><span className="min-w-0 break-words">{o.address}, {o.upazila ? `${o.upazila}, ` : ""}{o.district}</span></p>
            {o.note && <p className="mt-3 flex gap-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-900"><MessageSquareText className="mt-0.5 h-4 w-4 shrink-0" /><span className="min-w-0 break-words">{o.note}</span></p>}
            <div className="mt-4 grid grid-cols-2 gap-2">
              <a href={`tel:${o.phone}`} className={buttonClasses({ variant: "outline", size: "sm", className: "font-latin h-10" })}><Phone className="h-4 w-4" /> {o.phone}</a>
              <a href={`https://wa.me/88${o.phone}?text=${encodeURIComponent(hello)}`} target="_blank" rel="noopener noreferrer" className={buttonClasses({ variant: "outline", size: "sm", className: "h-10" })}><WhatsAppIcon className="h-4 w-4" /> WhatsApp</a>
            </div>
          </Panel>
          <Panel title="এই নম্বরের আগের অর্ডার" action={o.earlier.total > o.earlier.latest.length && <Link href={`/admin/orders?q=${o.phone}`} className="text-cta text-sm font-medium hover:underline">সব দেখুন</Link>}>
            {o.earlier.total === 0 ? (
              <p className="text-muted text-sm">এটিই প্রথম অর্ডার। ফোনে ভালো করে নিশ্চিত হয়ে নিন।</p>
            ) : (
              <>
                <dl className="mb-3 grid grid-cols-3 gap-2 text-center">
                  {([["মোট", o.earlier.total, "text-ink"], ["ডেলিভারড", o.earlier.delivered, "text-emerald-700"], ["বাতিল", o.earlier.cancelled, o.earlier.cancelled ? "text-rose-600" : "text-ink"]] as const).map(([label, n, cls]) => (
                    <div key={label} className="bg-surface flex flex-col-reverse rounded-xl py-2"><dt className="text-muted text-xs">{label}</dt><dd className={cn("text-lg font-bold", cls)}>{formatNumber(n)}</dd></div>
                  ))}
                </dl>
                <ul className="-mx-2">
                  {o.earlier.latest.map((x) => (
                    <li key={x.id}><Link href={`/admin/orders/${x.id}`} className="hover:bg-surface flex items-center justify-between gap-2 rounded-xl px-2 py-2 text-sm transition-colors"><span><span className="text-cta font-latin block font-medium">{x.orderNumber}</span><span className="text-muted text-xs">{formatDate(x.createdAt)} · {formatPrice(x.total)}</span></span><StatusPill status={x.status} /></Link></li>
                  ))}
                </ul>
              </>
            )}
          </Panel>
        </div>
      </div>
    </AdminPage>
  );
}

export default function AdminOrderPage({ params }: PageProps<"/admin/orders/[id]">) {
  return <Suspense fallback={<OrderBones />}><OrderView params={params} /></Suspense>;
}
