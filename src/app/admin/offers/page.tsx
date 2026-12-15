import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Plus } from "lucide-react";
import { AdminPage, panel } from "@/components/admin/AdminPage";
import { DataList } from "@/components/admin/DataList";
import { EndOffer } from "@/components/admin/EndOffer";
import { OFFER_STATE, OfferPill, offerText } from "@/components/admin/OfferPill";
import { Pager } from "@/components/admin/Pager";
import { Tabs } from "@/components/admin/Tabs";
import { Thumb } from "@/components/admin/Thumb";
import { buttonClasses } from "@/components/ui/Button";
import { OffersBones } from "@/components/admin/PageBones";
import { listAllProducts, type AdminOffer, type AdminProduct, type OfferState } from "@/lib/admin/catalog";
import { linkWith, one, PER_PAGE, toPage } from "@/lib/admin/search";
import { formatDate, formatPrice } from "@/lib/utils/format";
import { salePrice } from "@/lib/utils/offer";

export const metadata: Metadata = { title: "অফার" };

const PATH = "/admin/offers";
const STATES: OfferState[] = ["running", "upcoming", "ended"];
type Row = AdminProduct & { offer: AdminOffer };

const offerPrice = (p: Row) => salePrice(p.price, { offer_kind: p.offer.kind, offer_value: p.offer.value, offer_starts: p.offer.starts, offer_ends: p.offer.ends }, Date.parse(p.offer.starts));
const Prices = ({ p }: { p: Row }) => <span className="whitespace-nowrap tabular-nums"><s className="text-muted text-xs">{formatPrice(p.price)}</s> <strong>{formatPrice(offerPrice(p))}</strong></span>;
const Actions = ({ p }: { p: Row }) => (
  <span className="flex items-center justify-end gap-1 md:flex-col md:items-end xl:flex-row xl:items-center">
    <Link href={`${PATH}/new?product=${encodeURIComponent(p.id)}`} className="text-cta hover:bg-surface rounded-lg px-2.5 py-1.5 text-xs font-semibold">{p.offer.state === "ended" ? "আবার দিন" : "বদলান"}</Link>
    <EndOffer id={p.id} name={p.name} ended={p.offer.state === "ended"} />
  </span>
);

async function Offers({ searchParams }: { searchParams: PageProps<"/admin/offers">["searchParams"] }) {
  const sp = await searchParams;
  const want = one(sp.state);
  const page = toPage(sp.page);
  const all = (await listAllProducts()).filter((p): p is Row => p.offer !== null);
  const count = (s: OfferState) => all.filter((p) => p.offer.state === s).length;
  const state = STATES.find((s) => s === want) ?? "running";
  const found = all.filter((p) => p.offer.state === state).sort((a, b) => a.offer.ends.localeCompare(b.offer.ends));
  const rows = found.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  return (
    <AdminPage title="অফার" actions={<Link href={`${PATH}/new`} className={buttonClasses({ variant: "cta" })}><Plus className="h-4 w-4" /> নতুন অফার</Link>}>
      <Tabs label="অফারের অবস্থা" tabs={STATES.map((s) => ({ href: linkWith(PATH, {}, { state: s === "running" ? "" : s }), text: OFFER_STATE[s].label, count: count(s), active: s === state }))} />
      <section className={panel}>
        <DataList
          label="অফারের তালিকা"
          rows={rows}
          rowKey={(p) => p.id}
          empty={state === "running" ? "এখন কোনো অফার চলছে না" : state === "upcoming" ? "সামনে কোনো অফার ঠিক করা নেই" : "শেষ হওয়া কোনো অফার নেই"}
          columns={[
            { header: "পণ্য", cell: (p) => <span className="flex items-center gap-3"><Thumb src={p.image} /><span className="text-ink max-w-24 truncate font-medium xl:max-w-60">{p.name}</span></span> },
            { header: "ছাড়", cell: (p) => <OfferPill state={p.offer.state}>{offerText(p.offer)}</OfferPill>, className: "lg:max-xl:hidden" },
            { header: "দাম", cell: (p) => <Prices p={p} />, className: "text-right" },
            { header: "সময়", cell: (p) => <span className="text-muted block text-xs leading-5 whitespace-nowrap">{formatDate(p.offer.starts, true)} থেকে<br />{formatDate(p.offer.ends, true)} পর্যন্ত<br />Countdown {p.offer.countdown ? "চালু" : "বন্ধ"}</span> },
            { header: "কাজ", cell: (p) => <Actions p={p} />, className: "text-right" },
          ]}
          card={(p) => (
            <div>
              <div className="flex items-center gap-3"><Thumb src={p.image} /><span className="min-w-0 flex-1"><span className="text-ink block truncate font-medium">{p.name}</span><OfferPill state={p.offer.state}>{offerText(p.offer)}</OfferPill></span><Prices p={p} /></div>
              <div className="mt-2 flex items-center justify-between gap-2"><span className="text-muted text-xs">{formatDate(p.offer.ends, true)} পর্যন্ত</span><Actions p={p} /></div>
            </div>
          )}
        />
        <Pager path={PATH} params={{ state: state === "running" ? "" : state }} page={page} total={found.length} />
      </section>
    </AdminPage>
  );
}

export default function AdminOffersPage({ searchParams }: PageProps<"/admin/offers">) {
  return <Suspense fallback={<OffersBones />}><Offers searchParams={searchParams} /></Suspense>;
}
