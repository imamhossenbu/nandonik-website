import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AdminPage, panel } from "@/components/admin/AdminPage";
import { DataList } from "@/components/admin/DataList";
import { Filters } from "@/components/admin/Filters";
import { Pager } from "@/components/admin/Pager";
import { HistoryBones } from "@/components/admin/PageBones";
import { listMoves, type MoveReason, type StockMove } from "@/lib/admin/catalog";
import { linkWith, one, toPage } from "@/lib/admin/search";
import { cn } from "@/lib/utils/cn";
import { formatDate, formatNumber } from "@/lib/utils/format";
import { STOCK_REASONS } from "@/lib/validation/product";

export const metadata: Metadata = { title: "স্টকের হিসাব" };

const PATH = "/admin/inventory/history";
const REASONS: Record<MoveReason, string> = { order: "অর্ডার", cancel: "অর্ডার বাতিল", edit: "অর্ডার বদল", new: "নতুন পণ্য", ...STOCK_REASONS };

const Change = ({ m }: { m: StockMove }) => <span className={cn("font-bold tabular-nums", m.delta > 0 ? "text-emerald-700" : "text-rose-600")}>{m.delta > 0 ? "+" : "−"}{formatNumber(Math.abs(m.delta))}</span>;
const Why = ({ m }: { m: StockMove }) => (
  <span>
    {REASONS[m.reason]}
    {m.orderNumber && <> <Link href={`/admin/orders?q=${m.orderNumber}`} className="text-cta font-latin hover:underline">{m.orderNumber}</Link></>}
    {m.note && <span className="text-muted block text-xs">{m.note}</span>}
  </span>
);

async function History({ searchParams }: { searchParams: PageProps<"/admin/inventory/history">["searchParams"] }) {
  const sp = await searchParams;
  const reason = one(sp.reason) in REASONS ? one(sp.reason) : "";
  const [product, page] = [one(sp.product), toPage(sp.page)];
  const [q, from, to] = [one(sp.q), one(sp.from), one(sp.to)];
  const { rows, total } = await listMoves({ product, reason, q, from, to, page });
  const params = { product, reason, q, from, to };
  return (
    <AdminPage title={product && rows[0] ? `স্টকের হিসাব: ${rows[0].name}` : "স্টকের হিসাব"} back={{ href: "/admin/inventory", label: "ইনভেন্টরি" }}>
      {product && <Link href={linkWith(PATH, params, { product: "" })} className="text-cta text-sm hover:underline">সব পণ্যের হিসাব দেখুন</Link>}
      <section className={panel}>
        <Filters
          path={PATH}
          params={params}
          search={{ label: "হিসাব খুঁজুন", placeholder: "পণ্য, নোট বা অর্ডার নম্বর" }}
          fields={[{ kind: "select", key: "reason", label: "কারণ", options: [{ value: "", label: "সব কারণ" }, ...Object.entries(REASONS).map(([value, label]) => ({ value, label }))] }, { kind: "dates", label: "তারিখ" }]}
        >
        <DataList
          label="স্টকের হিসাব"
          rows={rows}
          rowKey={(m) => String(m.id)}
          empty={q || reason || from || to ? "এই খোঁজে কিছু পাওয়া যায়নি" : "এখানে এখনো কোনো হিসাব নেই। এখন থেকে স্টকের প্রতিটি বদল এখানে জমা হবে।"}
          columns={[
            { header: "সময়", cell: (m) => <span className="text-muted whitespace-nowrap">{formatDate(m.at, true)}</span> },
            { header: "পণ্য", cell: (m) => <><span className="text-ink block max-w-64 truncate font-medium">{m.name}</span>{m.label && <span className="text-muted text-xs">{m.label}</span>}</> },
            { header: "কারণ", cell: (m) => <Why m={m} /> },
            { header: "বদল", cell: (m) => <Change m={m} />, className: "text-right" },
            { header: "থাকল", cell: (m) => <span className="tabular-nums">{formatNumber(m.after)}টি</span>, className: "text-right" },
          ]}
          card={(m) => (
            <div className="flex items-start justify-between gap-3 text-sm">
              <div className="min-w-0"><p className="text-ink truncate font-medium">{m.name}{m.label && ` (${m.label})`}</p><Why m={m} /><p className="text-muted text-xs">{formatDate(m.at, true)}</p></div>
              <div className="shrink-0 text-right"><Change m={m} /><p className="text-muted text-xs">থাকল {formatNumber(m.after)}টি</p></div>
            </div>
          )}
        />
        <Pager path={PATH} params={params} page={page} total={total} />
        </Filters>
      </section>
    </AdminPage>
  );
}

export default function StockHistoryPage({ searchParams }: PageProps<"/admin/inventory/history">) {
  return <Suspense fallback={<HistoryBones />}><History searchParams={searchParams} /></Suspense>;
}
