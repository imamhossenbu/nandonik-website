import Image from "next/image";
import { io } from "next/cache";
import Link from "next/link";
import { Suspense } from "react";
import { Banknote, Clock3, PackageMinus, ReceiptText } from "lucide-react";
import { AdminPage, Panel, panel } from "@/components/admin/AdminPage";
import { DataList } from "@/components/admin/DataList";
import { DetailsLink } from "@/components/admin/DetailsLink";
import { QuickConfirm } from "@/components/admin/OrderActions";
import { PeriodPicker } from "@/components/admin/PeriodPicker";
import { SalesChart } from "@/components/admin/SalesChart";
import { StatCard } from "@/components/admin/StatCard";
import { StatusPill } from "@/components/admin/StatusPill";
import { DashboardBones } from "@/components/admin/PageBones";
import { getDashboard, getLatestOrders } from "@/lib/admin/stats";
import { toPeriod } from "@/lib/admin/period";
import { one } from "@/lib/admin/search";
import { NO_IMAGE } from "@/lib/api/rows";
import { cn } from "@/lib/utils/cn";
import { rangeLabel } from "@/lib/utils/dates";
import { formatDate, formatNumber, formatPrice } from "@/lib/utils/format";

const Thumb = ({ src }: { src: string }) => (
  <span className="bg-surface relative h-10 w-10 shrink-0 overflow-hidden rounded-lg"><Image src={src || NO_IMAGE} alt="" fill sizes="40px" className="object-cover" /></span>
);

async function Dashboard({ searchParams }: { searchParams: PageProps<"/admin">["searchParams"] }) {
  const sp = await searchParams;
  // The clock is read below: not before the page is really asked for.
  await io();
  // eslint-disable-next-line react-hooks/purity -- rendered once per request, after the address was read
  const period = toPeriod({ from: one(sp.from), to: one(sp.to) }, Date.now());
  const { from, to, days } = period;
  const [s, latest] = await Promise.all([getDashboard(period), getLatestOrders()]);
  return (
    <AdminPage title="ড্যাশবোর্ড" actions={<PeriodPicker from={from} to={to} />}>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard label="বিক্রি" value={formatPrice(s.sales)} now={s.sales} before={s.previousSales} note="বাতিল অর্ডার বাদে" icon={Banknote} />
        <StatCard label="অর্ডার" value={formatNumber(s.orders)} now={s.orders} before={s.previousOrders} note="বাতিল অর্ডার বাদে" icon={ReceiptText} href="/admin/orders" />
        <StatCard label="অপেক্ষায়" value={formatNumber(s.pending)} note={s.pending ? "ফোন করে কনফার্ম করুন" : "সব দেখা হয়েছে"} icon={Clock3} href="/admin/orders?status=pending" alert={s.pending > 0} />
        <StatCard label="কম স্টক" value={formatNumber(s.lowCount)} note="কমে এসেছে বা শেষ" icon={PackageMinus} href="/admin/inventory?show=low" alert={s.lowCount > 0} />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.7fr_1fr]">
        <Panel title={`বিক্রি (৳) · ${rangeLabel(from, to)}`}>
          <SalesChart key={`${from}${to}`} series={s.series} days={days} />
        </Panel>
        <Panel title="সেরা পণ্য">
          {s.best.length === 0 ? (
            <p className="text-muted py-10 text-center text-sm">এই সময়ে কোনো বিক্রি নেই</p>
          ) : (
            <ol className="space-y-3.5">
              {s.best.map((b) => (
                <li key={b.productId} className="flex items-center gap-3">
                  <Thumb src={b.image} />
                  <span className="min-w-0 flex-1">
                    <span className="text-ink block truncate text-sm font-medium">{b.name}</span>
                    <span className="text-muted text-xs">{formatNumber(b.qty)}টি বিক্রি</span>
                  </span>
                  <span className="text-ink text-sm font-semibold tabular-nums">{formatPrice(b.sales)}</span>
                </li>
              ))}
            </ol>
          )}
        </Panel>
      </div>

      <div className="grid items-start gap-4 xl:grid-cols-[1.7fr_1fr]">
        <section className={panel}>
          <div className="flex items-center justify-between px-4 pt-4 sm:px-5">
            <h2 className="text-ink font-semibold">সর্বশেষ অর্ডার</h2>
            <Link href="/admin/orders" className="text-cta text-sm font-medium hover:underline">সব দেখুন</Link>
          </div>
          <DataList
            label="সর্বশেষ অর্ডার"
            rows={latest}
            rowKey={(o) => o.id}
            href={(o) => `/admin/orders/${o.id}`}
            empty="এখনো কোনো অর্ডার আসেনি"
            columns={[
              { header: "নম্বর", cell: (o) => <Link href={`/admin/orders/${o.id}`} className="text-cta font-latin font-semibold hover:underline">{o.orderNumber}</Link> },
              { header: "ক্রেতা", cell: (o) => <><span className="text-ink block max-w-44 truncate">{o.customerName}</span><span className="text-muted text-xs">{o.district}</span></> },
              { header: "সময়", cell: (o) => <span className="text-muted whitespace-nowrap">{formatDate(o.createdAt, true)}</span>, className: "hidden 2xl:table-cell" },
              { header: "মোট", cell: (o) => <span className="font-semibold tabular-nums">{formatPrice(o.total)}</span>, className: "text-right" },
              { header: "অবস্থা", cell: (o) => <StatusPill status={o.status} /> },
              { header: "কাজ", cell: (o) => <span className="flex justify-end gap-2">{o.status === "pending" && <span className="hidden lg:block"><QuickConfirm id={o.id} /></span>}<DetailsLink href={`/admin/orders/${o.id}`} /></span>, className: "text-right" },
            ]}
            card={(o) => (
              <Link href={`/admin/orders/${o.id}`} className="flex items-center justify-between gap-3">
                <span className="min-w-0">
                  <span className="text-ink block truncate font-medium">{o.customerName}</span>
                  <span className="text-muted font-latin text-xs">{o.orderNumber} · {o.district}</span>
                </span>
                <span className="shrink-0 text-right"><span className="text-ink mb-1 block font-semibold">{formatPrice(o.total)}</span><StatusPill status={o.status} /></span>
              </Link>
            )}
          />
        </section>
        <Panel title="স্টক শেষের পথে" action={s.lowCount > s.low.length && <Link href="/admin/inventory?show=low" className="text-cta text-sm font-medium hover:underline">সব দেখুন</Link>}>
          {s.low.length === 0 ? (
            <p className="text-muted py-6 text-center text-sm">সব পণ্যের স্টক ঠিক আছে</p>
          ) : (
            <ul className="space-y-3.5">
              {s.low.map((l) => (
                <li key={`${l.productId}-${l.label}`}>
                  <Link href={`/admin/products/${l.productId}`} className="group flex items-center gap-3">
                    <Thumb src={l.image} />
                    <span className="min-w-0 flex-1">
                      <span className="text-ink block truncate text-sm font-medium group-hover:underline">{l.name}</span>
                      {l.label && <span className="text-muted text-xs">{l.label}</span>}
                    </span>
                    <span className={cn("shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1", l.stock === 0 ? "bg-rose-50 text-rose-700 ring-rose-200" : "bg-amber-50 text-amber-700 ring-amber-200")}>{l.stock === 0 ? "শেষ" : `${l.stock}টি`}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </AdminPage>
  );
}

export default function AdminDashboardPage({ searchParams }: PageProps<"/admin">) {
  return (
    <Suspense fallback={<DashboardBones />}>
      <Dashboard searchParams={searchParams} />
    </Suspense>
  );
}
