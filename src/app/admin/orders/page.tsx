import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { Suspense } from "react";
import { Search } from "lucide-react";
import { AdminPage, PageSkeleton, panel } from "@/components/admin/AdminPage";
import { DataList } from "@/components/admin/DataList";
import { QuickConfirm } from "@/components/admin/OrderActions";
import { Pager } from "@/components/admin/Pager";
import { StatusPill } from "@/components/admin/StatusPill";
import { Tabs } from "@/components/admin/Tabs";
import { STATUS_BADGE } from "@/components/orders/status";
import { buttonClasses } from "@/components/ui/Button";
import { fieldCls } from "@/components/ui/field";
import { listOrders, STATUSES } from "@/lib/admin/orders";
import { linkWith, one, toPage } from "@/lib/admin/search";
import { cn } from "@/lib/utils/cn";
import { formatDate, formatNumber, formatPrice } from "@/lib/utils/format";

export const metadata: Metadata = { title: "অর্ডার" };

const PATH = "/admin/orders";

async function Orders({ searchParams }: { searchParams: PageProps<"/admin/orders">["searchParams"] }) {
  const sp = await searchParams;
  const status = STATUSES.find((s) => s === one(sp.status)) ?? null;
  const [q, from, to, page] = [one(sp.q), one(sp.from), one(sp.to), toPage(sp.page)];
  const { rows, counts } = await listOrders({ status, q, from, to, page });
  const all = STATUSES.reduce((n, s) => n + counts[s], 0);
  const params = { status: status ?? "", q, from, to };
  const filtered = !!(q || from || to);

  return (
    <AdminPage title="অর্ডার">
      <Tabs
        label="অবস্থা অনুযায়ী"
        tabs={[
          { href: linkWith(PATH, params, { status: "" }), text: "সব", count: all, active: !status },
          ...STATUSES.map((s) => ({ href: linkWith(PATH, params, { status: s }), text: STATUS_BADGE[s].label, count: counts[s], active: status === s })),
        ]}
      />
      <section className={panel}>
        <Form action={PATH} className="flex flex-wrap items-end gap-3 border-b border-black/5 p-4 sm:px-5">
          {status && <input type="hidden" name="status" value={status} />}
          <div className="relative w-full sm:w-auto sm:min-w-56 sm:flex-1">
            <Search className="text-muted absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2" />
            <input name="q" type="search" defaultValue={q} key={q} aria-label="অর্ডার খুঁজুন" placeholder="অর্ডার নম্বর, নাম বা মোবাইল" className={cn(fieldCls, "h-11 pl-11")} />
          </div>
          <label className="text-muted min-w-32 flex-1 text-xs sm:flex-none">থেকে<input name="from" type="date" defaultValue={from} key={`f${from}`} className={cn(fieldCls, "mt-1 block h-11 pr-2 pl-3 sm:w-40")} /></label>
          <label className="text-muted min-w-32 flex-1 text-xs sm:flex-none">পর্যন্ত<input name="to" type="date" defaultValue={to} key={`t${to}`} className={cn(fieldCls, "mt-1 block h-11 pr-2 pl-3 sm:w-40")} /></label>
          <button type="submit" className={buttonClasses({ variant: "cta" })}>খুঁজুন</button>
          {filtered && <Link href={linkWith(PATH, { status: status ?? "" }, {})} className="text-cta self-center text-sm hover:underline">মুছুন</Link>}
        </Form>
        <DataList
          label="অর্ডার তালিকা"
          rows={rows}
          rowKey={(o) => o.id}
          empty={filtered ? "এই খোঁজে কোনো অর্ডার পাওয়া যায়নি" : "এখানে কোনো অর্ডার নেই"}
          columns={[
            { header: "নম্বর", cell: (o) => <Link href={`${PATH}/${o.id}`} className="text-cta font-latin font-semibold hover:underline">{o.orderNumber}</Link> },
            { header: "ক্রেতা", cell: (o) => <><span className="text-ink block max-w-48 truncate font-medium">{o.customerName}</span><a href={`tel:${o.phone}`} className="text-muted font-latin text-xs hover:underline">{o.phone}</a></> },
            { header: "জেলা", cell: (o) => <span className="text-muted">{o.district}</span>, className: "hidden lg:table-cell" },
            { header: "সময়", cell: (o) => <span className="text-muted whitespace-nowrap">{formatDate(o.createdAt, true)}</span>, className: "hidden xl:table-cell" },
            { header: "পণ্য", cell: (o) => `${formatNumber(o.items)}টি`, className: "hidden lg:table-cell" },
            { header: "মোট", cell: (o) => <span className="font-semibold tabular-nums">{formatPrice(o.total)}</span>, className: "text-right" },
            { header: "অবস্থা", cell: (o) => <StatusPill status={o.status} /> },
            { header: "কাজ", cell: (o) => (o.status === "pending" ? <QuickConfirm id={o.id} /> : <Link href={`${PATH}/${o.id}`} className="text-cta text-xs font-medium hover:underline">দেখুন</Link>), className: "text-right" },
          ]}
          card={(o) => (
            <div>
              <Link href={`${PATH}/${o.id}`} className="flex items-start justify-between gap-3">
                <span className="min-w-0">
                  <span className="text-ink block truncate font-semibold">{o.customerName}</span>
                  <span className="text-muted block text-xs"><span className="font-latin">{o.orderNumber}</span> · {formatDate(o.createdAt, true)}</span>
                  <span className="text-muted block text-xs">{o.upazila ? `${o.upazila}, ` : ""}{o.district} · {formatNumber(o.items)}টি পণ্য</span>
                </span>
                <span className="shrink-0 text-right"><span className="text-ink mb-1 block font-semibold">{formatPrice(o.total)}</span><StatusPill status={o.status} /></span>
              </Link>
              {o.status === "pending" && (
                <div className="mt-3 flex items-center gap-2">
                  <a href={`tel:${o.phone}`} className="text-cta ring-cta/30 rounded-lg px-3 py-1.5 text-xs font-semibold ring-1">কল করুন</a>
                  <QuickConfirm id={o.id} />
                </div>
              )}
            </div>
          )}
        />
        <Pager path={PATH} params={params} page={page} total={status ? counts[status] : all} />
      </section>
    </AdminPage>
  );
}

export default function AdminOrdersPage({ searchParams }: PageProps<"/admin/orders">) {
  return <Suspense fallback={<PageSkeleton />}><Orders searchParams={searchParams} /></Suspense>;
}
