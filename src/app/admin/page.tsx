import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { Banknote, Clock3, PackageMinus, ReceiptText } from "lucide-react";
import { AdminPage, PageSkeleton, Panel, panel } from "@/components/admin/AdminPage";
import { DataList } from "@/components/admin/DataList";
import { QuickConfirm } from "@/components/admin/OrderActions";
import { SalesChart } from "@/components/admin/SalesChart";
import { StatCard } from "@/components/admin/StatCard";
import { StatusPill } from "@/components/admin/StatusPill";
import { getDashboard, getLatestOrders, RANGES, toRange, type Range } from "@/lib/admin/stats";
import { NO_IMAGE } from "@/lib/api/rows";
import { cn } from "@/lib/utils/cn";
import { formatDate, formatNumber, formatPrice } from "@/lib/utils/format";

function RangePicker({ range }: { range: Range }) {
  return (
    <nav aria-label="সময়" className="flex rounded-xl bg-white p-1 ring-1 ring-black/5">
      {(Object.keys(RANGES) as Range[]).map((r) => (
        <Link key={r} href={`/admin?range=${r}`} scroll={false} aria-current={r === range ? "true" : undefined} className={cn("rounded-lg px-3.5 py-1.5 text-sm transition-colors", r === range ? "bg-cta font-semibold text-white" : "text-muted hover:text-ink")}>
          {RANGES[r].label}
        </Link>
      ))}
    </nav>
  );
}

const Thumb = ({ src }: { src: string }) => (
  <span className="bg-surface relative h-10 w-10 shrink-0 overflow-hidden rounded-lg"><Image src={src || NO_IMAGE} alt="" fill sizes="40px" className="object-cover" /></span>
);

async function Dashboard({ searchParams }: { searchParams: PageProps<"/admin">["searchParams"] }) {
  const range = toRange((await searchParams).range);
  const [s, latest] = await Promise.all([getDashboard(range), getLatestOrders()]);
  const days = RANGES[range].days;
  return (
    <AdminPage title="ড্যাশবোর্ড" actions={<RangePicker range={range} />}>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard label="বিক্রি" value={formatPrice(s.sales)} now={s.sales} before={s.previousSales} note="বাতিল অর্ডার বাদে" icon={Banknote} />
        <StatCard label="অর্ডার" value={formatNumber(s.orders)} now={s.orders} before={s.previousOrders} note="বাতিল অর্ডার বাদে" icon={ReceiptText} href="/admin/orders" />
        <StatCard label="অপেক্ষায়" value={formatNumber(s.pending)} note={s.pending ? "ফোন করে কনফার্ম করুন" : "সব দেখা হয়েছে"} icon={Clock3} href="/admin/orders?status=pending" alert={s.pending > 0} />
        <StatCard label="কম স্টক" value={formatNumber(s.lowCount)} note="5টি বা তার কম আছে" icon={PackageMinus} href="/admin/products?stock=low" alert={s.lowCount > 0} />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.7fr_1fr]">
        <Panel title={days === 1 ? "আজকের বিক্রি, ঘণ্টা ধরে (৳)" : `শেষ ${days} দিনের বিক্রি (৳)`}>
          <SalesChart key={range} series={s.series} days={days} />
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
            empty="এখনো কোনো অর্ডার আসেনি"
            columns={[
              { header: "নম্বর", cell: (o) => <Link href={`/admin/orders/${o.id}`} className="text-cta font-latin font-semibold hover:underline">{o.orderNumber}</Link> },
              { header: "ক্রেতা", cell: (o) => <><span className="text-ink block max-w-44 truncate">{o.customerName}</span><span className="text-muted text-xs">{o.district}</span></> },
              { header: "সময়", cell: (o) => <span className="text-muted whitespace-nowrap">{formatDate(o.createdAt, true)}</span>, className: "hidden 2xl:table-cell" },
              { header: "মোট", cell: (o) => <span className="font-semibold tabular-nums">{formatPrice(o.total)}</span>, className: "text-right" },
              { header: "অবস্থা", cell: (o) => <StatusPill status={o.status} /> },
              { header: "কাজ", cell: (o) => (o.status === "pending" ? <QuickConfirm id={o.id} /> : <Link href={`/admin/orders/${o.id}`} className="text-cta text-xs font-medium hover:underline">দেখুন</Link>), className: "text-right" },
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
        <Panel title="স্টক শেষের পথে" action={s.lowCount > s.low.length && <Link href="/admin/products?stock=low" className="text-cta text-sm font-medium hover:underline">সব দেখুন</Link>}>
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
    <Suspense fallback={<PageSkeleton />}>
      <Dashboard searchParams={searchParams} />
    </Suspense>
  );
}
