import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AdminPage, panel } from "@/components/admin/AdminPage";
import { DataList } from "@/components/admin/DataList";
import { DetailsLink } from "@/components/admin/DetailsLink";
import { Filters, type FilterField } from "@/components/admin/Filters";
import { QuickConfirm } from "@/components/admin/OrderActions";
import { Pager } from "@/components/admin/Pager";
import { StatusPill } from "@/components/admin/StatusPill";
import { Tabs } from "@/components/admin/Tabs";
import { STATUS_BADGE } from "@/components/orders/status";
import { Thumb } from "@/components/admin/Thumb";
import { OrdersBones } from "@/components/admin/PageBones";
import { DISTRICT_EN, DISTRICTS } from "@/data/districts";
import { getTopTotal, listOrders, NO_ORDER_FILTER, STATUSES, type OrderFilter } from "@/lib/admin/orders";
import { linkWith, one, toPage } from "@/lib/admin/search";
import { formatDate, formatNumber, formatPrice } from "@/lib/utils/format";

export const metadata: Metadata = { title: "অর্ডার" };

const PATH = "/admin/orders";

const FIELDS: FilterField[] = [
  { kind: "dates", label: "তারিখ" },
  { kind: "select", key: "sort", label: "সাজান", plain: true, options: [{ value: "", label: "নতুন আগে" }, { value: "old", label: "পুরোনো আগে" }, { value: "high", label: "বেশি টাকা আগে" }, { value: "low", label: "কম টাকা আগে" }] },
  { kind: "select", key: "district", label: "জেলা", more: true, searchable: true, options: [{ value: "", label: "সব জেলা" }, ...DISTRICTS.map((d) => ({ value: d, label: d, keywords: DISTRICT_EN[d] }))] },
  { kind: "select", key: "who", label: "কে অর্ডার করেছেন", more: true, options: [{ value: "", label: "সবাই" }, { value: "member", label: "অ্যাকাউন্ট আছে" }, { value: "guest", label: "গেস্ট" }] },
];

async function Orders({ searchParams }: { searchParams: PageProps<"/admin/orders">["searchParams"] }) {
  const sp = await searchParams;
  const status = STATUSES.find((s) => s === one(sp.status)) ?? null;
  const page = toPage(sp.page);
  const filter = Object.fromEntries(Object.keys(NO_ORDER_FILTER).map((k) => [k, one(sp[k])])) as OrderFilter;
  const [{ rows, counts }, top] = await Promise.all([listOrders({ ...filter, status, page }), getTopTotal()]);
  const all = STATUSES.reduce((n, s) => n + counts[s], 0);
  const params = { status: status ?? "", ...filter };
  const filtered = Object.entries(filter).some(([k, v]) => k !== "sort" && v);
  const to = (o: { id: string }) => `${PATH}/${o.id}`;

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
        <Filters path={PATH} params={params} search={{ label: "অর্ডার খুঁজুন", placeholder: "অর্ডার নম্বর, নাম বা মোবাইল" }} fields={[...FIELDS, { kind: "amount", label: "কত টাকার অর্ডার", top, more: true }]}>
        <DataList
          label="অর্ডার তালিকা"
          rows={rows}
          rowKey={(o) => o.id}
          href={to}
          empty={filtered ? "এই খোঁজে কোনো অর্ডার পাওয়া যায়নি" : "এখানে কোনো অর্ডার নেই"}
          columns={[
            { header: "অর্ডার", cell: (o) => <span className="flex items-center gap-3"><Thumb src={o.image} className="h-10 w-10" /><span><Link href={to(o)} className="text-cta font-latin block font-semibold whitespace-nowrap hover:underline">{o.orderNumber}</Link><span className="text-muted block text-xs whitespace-nowrap">{formatDate(o.createdAt, true)}</span></span></span> },
            { header: "ক্রেতা", cell: (o) => <><span className="text-ink block max-w-44 truncate font-medium">{o.customerName}</span><a href={`tel:${o.phone}`} className="text-muted font-latin text-xs hover:underline">{o.phone}</a></> },
            { header: "জেলা", cell: (o) => <span className="text-muted">{o.district}</span>, className: "hidden xl:table-cell" },
            { header: "পণ্য", cell: (o) => <span className="whitespace-nowrap">{formatNumber(o.items)}টি</span>, className: "hidden xl:table-cell" },
            { header: "মোট", cell: (o) => <span className="font-semibold tabular-nums">{formatPrice(o.total)}</span>, className: "text-right" },
            { header: "অবস্থা", cell: (o) => <StatusPill status={o.status} /> },
            { header: "কাজ", cell: (o) => <span className="flex justify-end gap-2">{o.status === "pending" && <span className="hidden lg:block"><QuickConfirm id={o.id} /></span>}<DetailsLink href={to(o)} /></span>, className: "text-right" },
          ]}
          card={(o) => (
            <div>
              <div className="flex items-start gap-3">
                <Thumb src={o.image} className="h-12 w-12" />
                <span className="min-w-0 flex-1">
                  <span className="text-ink block truncate font-semibold">{o.customerName}</span>
                  <span className="text-muted block text-xs"><span className="font-latin">{o.orderNumber}</span> · {formatDate(o.createdAt, true)}</span>
                  <span className="text-muted block text-xs">{o.upazila ? `${o.upazila}, ` : ""}{o.district} · {formatNumber(o.items)}টি পণ্য</span>
                </span>
                <span className="shrink-0 text-right"><span className="text-ink mb-1 block font-semibold">{formatPrice(o.total)}</span><StatusPill status={o.status} /></span>
              </div>
              <div className="mt-3 flex items-center gap-2">
                {o.status === "pending" && <QuickConfirm id={o.id} />}
                {o.status === "pending" && <a href={`tel:${o.phone}`} className="text-cta ring-cta/30 rounded-lg px-3 py-1.5 text-xs font-semibold ring-1">কল করুন</a>}
                <DetailsLink href={to(o)} className="ml-auto" />
              </div>
            </div>
          )}
        />
        <Pager path={PATH} params={params} page={page} total={status ? counts[status] : all} />
        </Filters>
      </section>
    </AdminPage>
  );
}

export default function AdminOrdersPage({ searchParams }: PageProps<"/admin/orders">) {
  return <Suspense fallback={<OrdersBones />}><Orders searchParams={searchParams} /></Suspense>;
}
