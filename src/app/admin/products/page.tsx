import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { Suspense } from "react";
import { Plus, Search } from "lucide-react";
import { AdminPage, PageSkeleton, panel } from "@/components/admin/AdminPage";
import { DataList } from "@/components/admin/DataList";
import { OfferPill, offerText } from "@/components/admin/OfferPill";
import { Pager } from "@/components/admin/Pager";
import { Tabs } from "@/components/admin/Tabs";
import { Thumb } from "@/components/admin/Thumb";
import { buttonClasses } from "@/components/ui/Button";
import { fieldCls } from "@/components/ui/field";
import { listProducts, type AdminProduct, type ProductView } from "@/lib/admin/catalog";
import { linkWith, one, toPage } from "@/lib/admin/search";
import { cn } from "@/lib/utils/cn";
import { formatNumber, formatPrice } from "@/lib/utils/format";

export const metadata: Metadata = { title: "পণ্য" };

const PATH = "/admin/products";
const VIEWS: [ProductView, string][] = [["all", "সব"], ["visible", "দোকানে আছে"], ["hidden", "লুকানো"]];

const Price = ({ p }: { p: AdminProduct }) => (
  <span className="whitespace-nowrap tabular-nums">
    {p.variants > 1 && <span className="text-muted text-xs">শুরু </span>}
    <span className="font-semibold">{formatPrice(p.priceNow)}</span>
    {p.priceNow < p.price && <s className="text-muted ml-1.5 text-xs">{formatPrice(p.price)}</s>}
  </span>
);
const Stock = ({ p }: { p: AdminProduct }) => <span className={cn("tabular-nums", p.stock === 0 && "font-semibold text-rose-600")}>{p.stock === 0 ? "শেষ" : `${formatNumber(p.stock)}টি`}</span>;
const Marks = ({ p }: { p: AdminProduct }) => (
  <span className="flex flex-wrap gap-1">
    {!p.visible && <OfferPill state="ended">লুকানো</OfferPill>}
    {p.offer && p.offer.state !== "ended" && <OfferPill state={p.offer.state}>{offerText(p.offer)}</OfferPill>}
  </span>
);

async function Products({ searchParams }: { searchParams: PageProps<"/admin/products">["searchParams"] }) {
  const sp = await searchParams;
  const [q, category, page] = [one(sp.q), one(sp.category), toPage(sp.page)];
  const view = VIEWS.find(([v]) => v === one(sp.view))?.[0] ?? "all";
  const { rows, counts, categories } = await listProducts({ q, category, view, page });
  const params = { q, category, view: view === "all" ? "" : view };

  return (
    <AdminPage title="পণ্য" actions={<Link href={`${PATH}/new`} className={buttonClasses({ variant: "cta" })}><Plus className="h-4 w-4" /> নতুন পণ্য</Link>}>
      <Tabs label="পণ্য বাছাই" tabs={VIEWS.map(([v, text]) => ({ href: linkWith(PATH, params, { view: v === "all" ? "" : v }), text, count: counts[v], active: v === view }))} />
      <section className={panel}>
        <Form action={PATH} className="flex flex-wrap gap-3 border-b border-black/5 p-4 sm:px-5">
          {view !== "all" && <input type="hidden" name="view" value={view} />}
          <div className="relative w-full sm:w-auto sm:min-w-56 sm:flex-1">
            <Search className="text-muted absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2" />
            <input name="q" type="search" defaultValue={q} key={q} aria-label="পণ্য খুঁজুন" placeholder="পণ্যের নাম, যেমন মধু বা modhu" className={cn(fieldCls, "h-11 pl-11")} />
          </div>
          <select name="category" defaultValue={category} key={category} aria-label="ক্যাটাগরি" className={cn(fieldCls, "h-11 flex-1 py-0 pl-3 sm:w-44 sm:flex-none")}>
            <option value="">সব ক্যাটাগরি</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <button type="submit" className={buttonClasses({ variant: "cta" })}>খুঁজুন</button>
        </Form>
        <DataList
          label="পণ্যের তালিকা"
          rows={rows}
          rowKey={(p) => p.id}
          empty={q || category ? "এই খোঁজে কোনো পণ্য পাওয়া যায়নি" : "এখানে কোনো পণ্য নেই"}
          columns={[
            { header: "পণ্য", cell: (p) => <Link href={`${PATH}/${p.id}`} className="flex items-center gap-3"><Thumb src={p.image} /><span className="text-ink hover:text-cta max-w-72 truncate font-medium">{p.name}</span></Link> },
            { header: "ক্যাটাগরি", cell: (p) => <span className="text-muted">{p.category}</span>, className: "hidden lg:table-cell" },
            { header: "অপশন", cell: (p) => <span className="text-muted">{p.variants ? `${formatNumber(p.variants)}টি` : "নেই"}</span>, className: "hidden xl:table-cell" },
            { header: "দাম", cell: (p) => <Price p={p} />, className: "text-right" },
            { header: "স্টক", cell: (p) => <Stock p={p} />, className: "text-right" },
            { header: "অবস্থা", cell: (p) => <Marks p={p} /> },
          ]}
          card={(p) => (
            <Link href={`${PATH}/${p.id}`} className="flex items-center gap-3">
              <Thumb src={p.image} className="h-14 w-14" />
              <span className="min-w-0 flex-1"><span className="text-ink block truncate font-medium">{p.name}</span><span className="text-muted mb-1 block text-xs">{p.category} · স্টক <Stock p={p} /></span><Marks p={p} /></span>
              <Price p={p} />
            </Link>
          )}
        />
        <Pager path={PATH} params={params} page={page} total={counts[view]} />
      </section>
    </AdminPage>
  );
}

export default function AdminProductsPage({ searchParams }: PageProps<"/admin/products">) {
  return <Suspense fallback={<PageSkeleton />}><Products searchParams={searchParams} /></Suspense>;
}
