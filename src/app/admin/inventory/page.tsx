import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Banknote, Boxes, History, PackageMinus, PackageX } from "lucide-react";
import { AdminPage, panel } from "@/components/admin/AdminPage";
import { DataList } from "@/components/admin/DataList";
import { Filters } from "@/components/admin/Filters";
import { Pager } from "@/components/admin/Pager";
import { StatCard } from "@/components/admin/StatCard";
import { StockButton } from "@/components/admin/StockButton";
import { Tabs } from "@/components/admin/Tabs";
import { Thumb } from "@/components/admin/Thumb";
import { buttonClasses } from "@/components/ui/Button";
import { InventoryBones } from "@/components/admin/PageBones";
import { getInventory, type StockRow, type StockView } from "@/lib/admin/catalog";
import { linkWith, one, toPage } from "@/lib/admin/search";
import { cn } from "@/lib/utils/cn";
import { formatNumber, formatPrice } from "@/lib/utils/format";

export const metadata: Metadata = { title: "ইনভেন্টরি" };

const PATH = "/admin/inventory";
const VIEWS: [StockView, string][] = [["all", "সব"], ["low", "কমে এসেছে"], ["out", "শেষ"]];

function Level({ r }: { r: StockRow }) {
  const tone = r.stock === 0 ? "bg-rose-50 text-rose-700 ring-rose-200" : r.stock <= r.lowAt ? "bg-amber-50 text-amber-700 ring-amber-200" : "bg-emerald-50 text-emerald-700 ring-emerald-200";
  return <span className={cn("inline-block min-w-12 rounded-full px-2.5 py-1 text-center text-sm font-bold tabular-nums ring-1", tone)}>{r.stock === 0 ? "শেষ" : formatNumber(r.stock)}</span>;
}
const Name = ({ r }: { r: StockRow }) => (
  <Link href={`/admin/products/${r.productId}`} className="flex min-w-0 items-center gap-3">
    <Thumb src={r.image} />
    <span className="min-w-0"><span className="text-ink hover:text-cta block max-w-72 truncate font-medium">{r.name}</span><span className="text-muted block text-xs">{[r.label, r.category, !r.visible && "লুকানো"].filter(Boolean).join(" · ")}</span></span>
  </Link>
);

async function Inventory({ searchParams }: { searchParams: PageProps<"/admin/inventory">["searchParams"] }) {
  const sp = await searchParams;
  const [q, category, sort, page] = [one(sp.q), one(sp.category), one(sp.sort), toPage(sp.page)];
  const view = VIEWS.find(([v]) => v === one(sp.show))?.[0] ?? "all";
  const inv = await getInventory({ q, view, page, category, sort });
  const params = { q, category, sort, show: view === "all" ? "" : view };
  return (
    <AdminPage title="ইনভেন্টরি" actions={<Link href={`${PATH}/history`} className={buttonClasses({ variant: "outline", size: "sm" })}><History className="h-4 w-4" /> স্টকের হিসাব</Link>}>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="মোট মাল" value={`${formatNumber(inv.units)}টি`} icon={Boxes} />
        <StatCard label="স্টকের মূল্য" value={formatPrice(inv.value)} note="বিক্রির দামে" icon={Banknote} />
        <StatCard label="কমে এসেছে" value={formatNumber(inv.lowTotal)} icon={PackageMinus} href={`${PATH}?show=low`} alert={inv.lowTotal > 0} />
        <StatCard label="শেষ হয়ে গেছে" value={formatNumber(inv.outTotal)} icon={PackageX} href={`${PATH}?show=out`} alert={inv.outTotal > 0} />
      </div>
      <Tabs label="স্টক অনুযায়ী" tabs={VIEWS.map(([v, text]) => ({ href: linkWith(PATH, params, { show: v === "all" ? "" : v }), text, count: inv.counts[v], active: v === view }))} />
      <section className={panel}>
        <Filters
          path={PATH}
          params={params}
          search={{ label: "স্টক খুঁজুন", placeholder: "পণ্য, রং বা সাইজ" }}
          fields={[
            { kind: "select", key: "category", label: "ক্যাটাগরি", options: [{ value: "", label: "সব ক্যাটাগরি" }, ...inv.categories.map((c) => ({ value: c, label: c }))] },
            { kind: "select", key: "sort", label: "সাজান", plain: true, options: [{ value: "", label: "নিজে থেকে" }, { value: "few", label: "কম স্টক আগে" }, { value: "many", label: "বেশি স্টক আগে" }, { value: "sold", label: "বেশি বিক্রি আগে" }, { value: "name", label: "নাম অনুযায়ী" }] },
          ]}
        >
        <DataList
          label="স্টকের তালিকা"
          rows={inv.rows}
          rowKey={(r) => `${r.productId}:${r.variantId}`}
          empty={q || category ? "এই খোঁজে কিছু পাওয়া যায়নি" : view === "all" ? "এখনো কোনো পণ্য নেই" : "ভালো খবর, এমন কোনো পণ্য নেই"}
          columns={[
            { header: "পণ্য", cell: (r) => <Name r={r} /> },
            { header: "দাম", cell: (r) => <span className="tabular-nums">{formatPrice(r.price)}</span>, className: "hidden text-right lg:table-cell" },
            { header: "30 দিনে বিক্রি", cell: (r) => <span className="text-muted tabular-nums">{formatNumber(r.sold)}টি</span>, className: "hidden text-right lg:table-cell" },
            { header: "স্টক", cell: (r) => <Level r={r} />, className: "text-center" },
            { header: "কাজ", cell: (r) => <StockButton row={r} />, className: "text-right" },
          ]}
          card={(r) => (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3"><Name r={r} /><Level r={r} /></div>
              <div className="flex items-center justify-between"><span className="text-muted text-xs">30 দিনে বিক্রি {formatNumber(r.sold)}টি</span><StockButton row={r} /></div>
            </div>
          )}
        />
        <Pager path={PATH} params={params} page={page} total={inv.counts[view]} />
        </Filters>
      </section>
    </AdminPage>
  );
}

export default function InventoryPage({ searchParams }: PageProps<"/admin/inventory">) {
  return <Suspense fallback={<InventoryBones />}><Inventory searchParams={searchParams} /></Suspense>;
}
