import { Banknote, Boxes, ChevronRight, Clock3, GripVertical, MapPin, PackageMinus, PackageX, Plus, Printer, ReceiptText, Search } from "lucide-react";
import { box, Field as Box, Head, PasswordBones, PhotoBones } from "@/components/dashboard/DashboardBones";
import { InvoiceBones } from "@/components/orders/InvoiceBones";
import { STATUS_BADGE } from "@/components/orders/status";
import { buttonClasses } from "@/components/ui/Button";
import { Bone, Line, times, uneven } from "@/components/ui/Bone";
import { ELSEWHERE, SECTIONS } from "@/lib/content/fields";
import { cn } from "@/lib/utils/cn";
import { Button, Field, ListPage, Named, Page, Panel, panel, Pill, Right, Rows, Square, Stat, SwitchRow, Tool, Tools, Two } from "./Bones";

/* What each admin page looks like until its data comes. Same boxes, same names, same columns. */

/** The button at the top right, as it will be, not yet to be pressed. */
const Top = ({ children, main }: { children: React.ReactNode; main?: boolean }) => <span className={buttonClasses({ variant: main ? "cta" : "outline", size: main ? "md" : "sm", className: "opacity-60" })}>{children}</span>;
const Add = ({ children }: { children: React.ReactNode }) => <Top main><Plus className="h-4 w-4" /> {children}</Top>;
const TWO_COLUMNS = "grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-[repeat(2,minmax(0,1fr))]";

const BARS = ["h-1/4", "h-2/5", "h-1/3", "h-3/5", "h-1/2", "h-1/5", "h-4/5"];

export function DashboardBones() {
  const small = (n: number, end: React.ReactNode) => <ul className="space-y-3.5">{times(n).map((i) => <li key={i} className="flex items-center gap-3"><Square className="h-10 w-10" /><span className="min-w-0 flex-1"><Line w={uneven(i)} /><Line w="w-16" className="text-xs" /></span>{end}</li>)}</ul>;
  return (
    <Page title="ড্যাশবোর্ড" actions={<><Bone className="h-11 w-52 rounded-2xl bg-white" /><Bone className="h-11 w-52 rounded-xl bg-white" /></>}>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4"><Stat label="বিক্রি" icon={Banknote} /><Stat label="অর্ডার" icon={ReceiptText} /><Stat label="অপেক্ষায়" icon={Clock3} /><Stat label="কম স্টক" icon={PackageMinus} /></div>
      <div className="grid gap-4 xl:grid-cols-[1.7fr_1fr]">
        <Panel title="বিক্রি (৳)">
          <div className="flex gap-2">
            <div className="flex h-52 w-9 shrink-0 flex-col items-end justify-between">{times(5).map((i) => <Bone key={i} className="h-2 w-6" />)}</div>
            <div className="flex h-52 flex-1 items-end justify-around border-b border-black/20">{BARS.map((h) => <Bone key={h} className={cn("w-6 rounded-t-[4px] rounded-b-none", h)} />)}</div>
          </div>
          <div className="mt-2 ml-11 flex justify-around">{BARS.map((h) => <Line key={h} w="h-2 w-4" className="text-xs" />)}</div>
          <Line className="mt-4" />
        </Panel>
        <Panel title="সেরা পণ্য">{small(5, <Bone className="w-12" />)}</Panel>
      </div>
      <div className="grid items-start gap-4 xl:grid-cols-[1.7fr_1fr]">
        <section className={panel}>
          <div className="flex items-center justify-between px-4 pt-4 sm:px-5"><h2 className="text-ink font-semibold">সর্বশেষ অর্ডার</h2><Line w="w-16" /></div>
          <Rows
            rows={8}
            columns={[
              { header: "নম্বর", cell: () => <Line w="w-24" /> },
              { header: "ক্রেতা", cell: (i) => <Two i={i} under="w-14" /> },
              { header: "সময়", cell: () => <Line w="w-36" />, className: "hidden 2xl:table-cell" },
              { header: "মোট", cell: () => <Right />, className: "text-right" },
              { header: "অবস্থা", cell: () => <Pill /> },
              { header: "কাজ", cell: () => <Tool className="ml-auto" />, className: "text-right" },
            ]}
            card={(i) => <div className="flex items-center justify-between gap-3"><span><Line w={uneven(i)} className="text-base" /><Line w="w-40" className="text-xs" /></span><span className="flex flex-col items-end"><Line w="w-14" className="mb-1 text-base" /><Pill /></span></div>}
          />
        </section>
        <Panel title="স্টক শেষের পথে">{small(6, <Pill className="w-11" />)}</Panel>
      </div>
    </Page>
  );
}

export function OrdersBones() {
  return (
    <ListPage title="অর্ডার" tabs={["সব", ...Object.values(STATUS_BADGE).map((b) => b.label)]} filters={{ search: "অর্ডার নম্বর, নাম বা মোবাইল", boxes: ["date", "নতুন আগে"], more: true }}>
      <Rows
        columns={[
          { header: "অর্ডার", cell: () => <span className="flex items-center gap-3"><Square className="h-10 w-10" /><span><Line w="w-24" /><Line w="w-32" className="text-xs" /></span></span> },
          { header: "ক্রেতা", cell: (i) => <Two i={i} under="w-24" /> },
          { header: "জেলা", cell: () => <Line w="w-16" />, className: "hidden xl:table-cell" },
          { header: "পণ্য", cell: () => <Line w="w-8" />, className: "hidden xl:table-cell" },
          { header: "মোট", cell: () => <Right />, className: "text-right" },
          { header: "অবস্থা", cell: () => <Pill /> },
          { header: "কাজ", cell: () => <Tool className="ml-auto" />, className: "text-right" },
        ]}
        card={(i) => (
          <div>
            <div className="flex items-start gap-3"><Square className="h-12 w-12" /><span className="min-w-0 flex-1"><Line w={uneven(i)} className="text-base" /><Line w="w-32" className="text-xs" /><Line w="w-28" className="text-xs" /></span><span className="flex shrink-0 flex-col items-end"><Line w="w-14" className="mb-1 text-base" /><Pill /></span></div>
            <Tool className="mt-3 ml-auto" />
          </div>
        )}
      />
    </ListPage>
  );
}

export function OrderBones() {
  return (
    <Page back={{ href: "/admin/orders", label: "সব অর্ডার" }} title={<span className="flex items-center gap-3"><Line w="h-6 w-40" className="text-2xl" /><Pill /></span>} actions={<Top><Printer className="h-4 w-4" /> ইনভয়েস</Top>} about={<Line w="w-64" />}>
      <section className={cn(panel, "overflow-hidden")}>
        <div className="bg-surface/60 flex flex-wrap items-center gap-4 p-4 sm:p-5"><Square className="h-12 w-12 rounded-2xl" /><div className="min-w-0 flex-1 basis-56"><Line w="h-4 w-52" className="text-lg" /><Line w="w-72 max-w-full" /></div><Button className="w-full sm:w-44" /><Button className="w-full sm:w-28" /></div>
        <div className="grid gap-5 border-t border-black/5 px-4 py-5 sm:px-5 md:grid-cols-4 md:gap-2">{times(4).map((i) => <div key={i} className="flex items-start gap-3 md:flex-col md:items-center"><Bone className="h-10 w-10 shrink-0 rounded-full" /><span className="flex flex-col pt-1 md:items-center md:pt-0"><Line w="w-24" /><Line w="w-32" className="mt-0.5 text-xs" /></span></div>)}</div>
      </section>
      <div className="grid items-start gap-4 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-4">
          <Panel title="পণ্য">
            <ul className="space-y-3">{times(2).map((i) => <li key={i} className="flex items-center gap-3"><Square className="h-12 w-12" /><span className="flex-1"><Line w={uneven(i)} /><Line w="w-20" className="text-xs" /></span><Bone className="w-14" /></li>)}</ul>
            <div className="mt-4 space-y-1.5 border-t border-black/5 pt-3">
              {["সাবটোটাল", "ডেলিভারি চার্জ"].map((t) => <div key={t} className="text-muted flex items-center justify-between text-sm">{t}<Bone className="w-12" /></div>)}
              <div className="text-ink flex items-center justify-between font-bold">মোট (ক্যাশ অন ডেলিভারি)<Bone className="h-4 w-16" /></div>
            </div>
            <Bone className="mt-4 h-9 w-44 rounded-xl" />
          </Panel>
          <Panel title="নিজের নোট"><Bone className="h-12 rounded-xl" /><Bone className="mt-3 ml-auto h-9 w-24 rounded-xl" /></Panel>
        </div>
        <div className="space-y-4 max-lg:order-first">
          <Panel title="ক্রেতা">
            <Line w="h-4 w-32" className="text-lg" /><p className="text-muted mt-1.5 flex gap-2 text-sm"><MapPin className="mt-0.5 h-4 w-4" /><Line w="w-48" /></p>
            <div className="mt-4 grid grid-cols-2 gap-2"><Bone className="h-10 rounded-xl" /><Bone className="h-10 rounded-xl" /></div>
          </Panel>
          <Panel title="এই নম্বরের আগের অর্ডার"><div className="grid grid-cols-3 gap-2">{times(3).map((i) => <div key={i} className="bg-surface flex flex-col items-center rounded-xl py-2"><Line w="h-4 w-6" className="text-lg" /><Line w="w-10" className="text-xs" /></div>)}</div></Panel>
        </div>
      </div>
    </Page>
  );
}

export const AdminInvoiceBones = () => <Page title="ইনভয়েস" back={{ href: "/admin/orders", label: "সব অর্ডার" }} actions={<Button className="w-40" />}><InvoiceBones /></Page>;

export function ProductsBones() {
  return (
    <ListPage title="পণ্য" actions={<Add>নতুন পণ্য</Add>} tabs={["সব", "দোকানে আছে", "লুকানো"]} filters={{ search: "পণ্যের নাম, যেমন মধু বা modhu", boxes: ["সব ক্যাটাগরি", "নতুন আগে"], more: true }}>
      <Rows
        columns={[
          { header: "পণ্য", cell: (i) => <Named i={i} under={null} /> },
          { header: "ক্যাটাগরি", cell: () => <Line w="w-16" />, className: "hidden lg:table-cell" },
          { header: "অপশন", cell: () => <Line w="w-8" />, className: "hidden xl:table-cell" },
          { header: "দাম", cell: () => <Right w="w-24" />, className: "text-right" },
          { header: "স্টক", cell: () => <Right w="w-10" />, className: "text-right" },
          { header: "অবস্থা", cell: (i) => (i % 3 === 1 ? <Pill /> : null) },
        ]}
        card={(i) => <div className="flex items-center gap-3"><Square className="h-14 w-14" /><span className="min-w-0 flex-1"><Line w={uneven(i)} className="text-base" /><Line w="w-28" className="mb-1 text-xs" /></span><Bone className="w-16" /></div>}
      />
    </ListPage>
  );
}

/** One product, new or old. */
export function ProductFormBones({ isNew }: { isNew?: boolean }) {
  return (
    <Page title={isNew ? "নতুন পণ্য" : <Line w="h-6 w-56" className="text-2xl" />} back={{ href: "/admin/products", label: "সব পণ্য" }} actions={!isNew && <><Bone className="h-9 w-24 rounded-xl" /><Bone className="h-9 w-32 rounded-xl" /><Bone className="h-9 w-32 rounded-xl" /></>}>
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="space-y-5">
          <Panel title="পণ্যের তথ্য"><div className="space-y-4"><Field label="নাম" value={!isNew} /><Field label="বিবরণ" box="h-42" value={!isNew} hint /></div></Panel>
          <Panel title="ছবি"><div className="grid grid-cols-3 gap-3 sm:grid-cols-4">{times(isNew ? 1 : 3).map((i) => <Bone key={i} className="aspect-square h-auto rounded-xl" />)}</div></Panel>
          <Panel title="দাম ও স্টক">
            <Bone className="mb-5 h-11 w-full max-w-lg rounded-2xl" />
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3"><Field label="দাম (৳)" value={!isNew} /><Field label="আগের দাম" value={!isNew} hint /><Field label="স্টক" value={!isNew} /></div>
          </Panel>
        </div>
        <div className="space-y-5">
          <Panel title="কোথায় দেখাবে"><Field label="ক্যাটাগরি" /><div className="mt-3 divide-y divide-black/5"><SwitchRow label="দোকানে দেখান" /><SwitchRow label="নতুন পণ্য" hint /><SwitchRow label="ফিচার্ড" hint /></div></Panel>
          {!isNew && <Panel title="অফার"><Line w="w-40" /><Bone className="mt-3 h-9 w-24 rounded-xl" /></Panel>}
          <Panel title="আরও"><div className="space-y-4"><Field label="স্টক কত হলে সতর্ক করব" /><Field label="লিংকের নাম" value={!isNew} hint /></div></Panel>
          <Button className="w-full" />
        </div>
      </div>
    </Page>
  );
}

export function InventoryBones() {
  return (
    <ListPage
      title="ইনভেন্টরি" actions={<Bone className="h-9 w-34 rounded-xl" />} tabs={["সব", "কমে এসেছে", "শেষ"]} filters={{ search: "পণ্য, রং বা সাইজ", boxes: ["সব ক্যাটাগরি", "নিজে থেকে"] }}
      before={<div className="grid grid-cols-2 gap-3 lg:grid-cols-4"><Stat label="মোট মাল" icon={Boxes} /><Stat label="স্টকের মূল্য" icon={Banknote} /><Stat label="কমে এসেছে" icon={PackageMinus} /><Stat label="শেষ হয়ে গেছে" icon={PackageX} /></div>}
    >
      <Rows
        columns={[
          { header: "পণ্য", cell: (i) => <Named i={i} /> },
          { header: "দাম", cell: () => <Right w="w-12" />, className: "hidden text-right lg:table-cell" },
          { header: "30 দিনে বিক্রি", cell: () => <Right w="w-8" />, className: "hidden text-right lg:table-cell" },
          { header: "স্টক", cell: () => <Pill className="h-7 w-12" />, className: "text-center" },
          { header: "কাজ", cell: () => <Tool className="ml-auto h-8 w-28" />, className: "text-right" },
        ]}
        card={(i) => <div className="space-y-3"><div className="flex items-center justify-between gap-3"><Named i={i} text="text-base" /><Pill className="h-7 w-12" /></div><div className="flex items-center justify-between"><Line w="w-28" className="text-xs" /><Tool className="h-8 w-28" /></div></div>}
      />
    </ListPage>
  );
}

export function HistoryBones() {
  return (
    <ListPage title="স্টকের হিসাব" back={{ href: "/admin/inventory", label: "ইনভেন্টরি" }} filters={{ search: "পণ্য, নোট বা অর্ডার নম্বর", boxes: ["সব কারণ", "date"] }}>
      <Rows
        columns={[
          { header: "সময়", cell: () => <Line w="w-36" /> },
          { header: "পণ্য", cell: (i) => <Two i={i} under="w-12" /> },
          { header: "কারণ", cell: () => <Line w="w-32" /> },
          { header: "বদল", cell: () => <Right w="w-7" />, className: "text-right" },
          { header: "থাকল", cell: () => <Right w="w-10" />, className: "text-right" },
        ]}
        card={(i) => <div className="flex items-start justify-between gap-3"><span><Line w={uneven(i)} /><Line w="w-28" /><Line w="w-36" className="text-xs" /></span><span className="flex flex-col items-end"><Line w="w-7" /><Line w="w-14" className="text-xs" /></span></div>}
      />
    </ListPage>
  );
}

export function OffersBones() {
  return (
    <ListPage title="অফার" actions={<Add>নতুন অফার</Add>} tabs={["চলছে", "আসছে", "শেষ"]}>
      <Rows
        rows={3}
        columns={[
          { header: "পণ্য", cell: (i) => <Named i={i} under={null} /> },
          { header: "ছাড়", cell: () => <Pill />, className: "lg:max-xl:hidden" },
          { header: "দাম", cell: () => <Right w="w-20" />, className: "text-right" },
          { header: "সময়", cell: () => <span className="block"><Line w="w-40" className="h-5 text-xs" /><Line w="w-40" className="h-5 text-xs" /><Line w="w-20" className="h-5 text-xs" /></span> },
          { header: "কাজ", cell: () => <Right w="w-24" />, className: "text-right" },
        ]}
        card={(i) => <div><div className="flex items-center gap-3"><Square /><span className="flex-1"><Line w={uneven(i)} className="text-base" /><Pill /></span><Bone className="w-20" /></div><div className="mt-2 flex items-center justify-between"><Line w="w-32" className="text-xs" /><Line w="w-24" className="h-7" /></div></div>}
      />
    </ListPage>
  );
}

const SearchBox = ({ text }: { text: string }) => <div className="border-navy/15 mb-2 flex h-12 items-center gap-3 rounded-xl border px-4 text-[15px] text-gray-400"><Search className="text-muted h-4 w-4" />{text}</div>;
/** The list scrolls in a box of a fixed height (`box`), so the last row is cut as it is in the real one. */
const Choices = ({ n, under, box }: { n: number; under?: boolean; box: string }) => <ul className={cn("overflow-hidden", box)}>{times(n).map((i) => <li key={i} className="flex items-center gap-3 px-2 py-2"><Bone className="h-5 w-5 rounded-md" /><Square className="h-10 w-10" /><span className="flex-1"><Line w={uneven(i)} />{under && <Line w="w-14" className="text-xs" />}</span><Bone className="w-12" /></li>)}</ul>;

export function OfferFormBones() {
  return (
    <Page title="অফার দিন" back={{ href: "/admin/offers", label: "সব অফার" }}>
      <div className={TWO_COLUMNS}>
        <Panel title="কোন পণ্যে"><SearchBox text="নাম বা ক্যাটাগরি" /><div className="text-muted flex items-center gap-3 border-b border-black/5 px-2 py-2 text-sm"><Bone className="h-5 w-5 rounded-md" /> সব পণ্য</div><Choices n={8} under box="max-h-[26rem]" /></Panel>
        <div className="space-y-5">
          <Panel title="কত ছাড়"><Bone className="mb-4 h-11 w-52 rounded-2xl" /><Field label="কত শতাংশ" value={false} hint /></Panel>
          <Panel title="কত দিন চলবে"><div className="mb-4 flex flex-wrap gap-2">{times(4).map((i) => <Bone key={i} className="h-9 w-20 rounded-full" />)}</div><div className="grid gap-4 sm:grid-cols-2"><Field label="শুরু" /><Field label="শেষ" /></div><Line w="h-2.5 w-56" className="mt-2 text-xs" /></Panel>
          <Panel><SwitchRow label="সাইটে countdown দেখান" hint /></Panel>
          <Button className="w-full sm:w-40" />
        </div>
      </div>
    </Page>
  );
}

export function CategoriesBones() {
  return (
    <Page title="ক্যাটাগরি" actions={<Add>নতুন ক্যাটাগরি</Add>}>
      <ul className={cn(panel, "divide-y divide-black/5")}>{times(4).map((i) => <li key={i} className="flex items-center gap-3 p-3 sm:px-5"><Square className="h-14 w-14" /><div className="min-w-0 flex-1"><Line w="h-3.5 w-20" className="text-base" /><Line w="w-36 max-w-full" className="text-xs" /></div><Tools n={4} /></li>)}</ul>
    </Page>
  );
}

export function OptionsBones() {
  const set = (key: number, chips: string[]) => <li key={key} className="flex items-start gap-3 py-4 first:pt-0"><div className="flex-1"><Line w="h-3.5 w-24" className="mb-2 text-base" /><div className="flex flex-wrap gap-1.5">{chips.map((w, i) => <Bone key={i} className={cn("h-7 rounded-lg", w)} />)}</div></div><Tools n={2} /></li>;
  return (
    <Page title="সাইজ ও রং">
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
        <Panel title="সাইজ ও পরিমাণ" action={<Bone className="h-9 w-44 rounded-xl" />}><ul className="divide-y divide-black/5">{times(3).map((k) => set(k, ["w-9", "w-10", "w-9", "w-11"]))}</ul></Panel>
        <Panel title="রং" action={<Bone className="h-9 w-40 rounded-xl" />}><ul>{set(0, ["w-18", "w-16", "w-16", "w-18", "w-20", "w-18", "w-22", "w-20"])}</ul></Panel>
      </div>
    </Page>
  );
}

export function HomeBones() {
  return (
    <Page title="হোম পেজ" actions={<Bone className="h-9 w-34 rounded-xl" />} about="টেনে ওপরে-নিচে সাজান, সুইচ দিয়ে দেখান বা লুকান। লেখা ও ছবি বদলাতে নামের ওপর চাপ দিন।">
      <ol className={cn(panel, "divide-y divide-black/5")}>
        {times(12).map((i) => <li key={i} className="flex items-center gap-2 p-3 sm:px-5"><GripVertical className="text-muted/40 m-1.5 h-5 w-5" /><span className="min-w-0 flex-1"><Line w={uneven(i)} className="text-base" /><Line w="w-52 max-w-full" className="text-xs" /></span><span className="hidden sm:block"><Tools n={2} /></span><Bone className="h-6 w-11 rounded-full" /><Bone className="h-8 w-8 rounded-lg sm:w-22" /></li>)}
      </ol>
      <section>
        <h2 className="text-ink mb-3 font-semibold">হোম পেজের বাইরে</h2>
        <ul className={cn(panel, "divide-y divide-black/5")}>{ELSEWHERE.map((key) => <li key={key} className="flex items-center gap-3 p-4 sm:px-5"><span className="flex-1"><span className="text-ink block font-semibold">{SECTIONS[key].name}</span><span className="text-muted block text-xs">{SECTIONS[key].about}</span></span><ChevronRight className="text-muted h-5 w-5" /></li>)}</ul>
      </section>
    </Page>
  );
}

export function SectionBones() {
  return (
    <Page title={<Line w="h-6 w-48" className="text-2xl" />} back={{ href: "/admin/home", label: "হোম পেজ" }} actions={<Bone className="h-9 w-34 rounded-xl" />} about={<Line w="w-72 max-w-full" />}>
      <div className="max-w-3xl space-y-5">
        <div className={cn(panel, "space-y-2.5 p-4 sm:p-6")}><Line w="w-20" />{times(4).map((i) => <div key={i} className="flex items-center gap-3 rounded-xl p-3 ring-1 ring-black/10"><Square className="h-9 w-9" /><Bone className="w-1/2" /><span className="ml-auto"><Tools n={2} /></span></div>)}<Bone className="h-12 rounded-xl" /></div>
        <div className={cn(panel, "flex items-center gap-3 p-3")}><Button className="w-26" /><Line w="w-24" /></div>
      </div>
    </Page>
  );
}

export function ReviewsBones() {
  return (
    <ListPage title="রিভিউ" about="পণ্য হাতে পাওয়ার পর ক্রেতা “আমার অর্ডার” থেকে রিভিউ দেন। আপনি অনুমোদন দিলে তবেই দোকানে দেখায়।" tabs={["অনুমোদনের অপেক্ষায়", "দোকানে আছে", "লুকানো", "সব"]} filters={{ search: "ক্রেতা, পণ্য বা রিভিউয়ের কথা", boxes: ["সব রেটিং", "date"] }}>
      <ul className="divide-y divide-black/5">
        {times(3).map((i) => (
          <li key={i} className="space-y-3 p-4 sm:p-5">
            <div className="flex flex-wrap items-center gap-x-3"><Bone className="h-4 w-24" /><Line w="w-24" className="text-base" /><Line w="w-36" className="text-xs" /></div>
            <Line w="h-3.5 w-3/5" className="text-[15px] leading-relaxed" />
            <div className="bg-surface/70 flex items-center gap-3 rounded-xl p-2 pr-3"><Square className="h-9 w-9" /><Bone className={uneven(i)} /><Bone className="ml-auto h-2.5 w-24" /></div>
            <div className="flex gap-2"><Bone className="h-9 w-32 rounded-xl" /><Bone className="h-9 w-20 rounded-xl" /><Bone className="h-9 w-16 rounded-xl" /></div>
          </li>
        ))}
      </ul>
    </ListPage>
  );
}

export function MessagesBones() {
  return (
    <ListPage title="মেসেজ" tabs={["সব", "না-পড়া"]} filters={{ search: "নাম, মোবাইল বা মেসেজের কথা", boxes: ["date"] }}>
      <ul className="divide-y divide-black/5">
        {times(4).map((i) => (
          <li key={i} className="p-4 sm:p-5">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4"><Line w={cn("h-3.5", uneven(i + 1))} className="text-base" /><Line w="w-36" className="text-xs" /></div>
            <Line w={cn("h-3.5", i % 2 ? "w-2/5" : "w-3/5")} className="mt-2 text-[15px]" />
            <div className="mt-3 flex gap-2"><Bone className="h-8 w-16 rounded-lg" /><Bone className="h-8 w-28 rounded-lg" /><Bone className="h-8 w-28 rounded-lg" /></div>
          </li>
        ))}
      </ul>
    </ListPage>
  );
}

export function NewsletterBones() {
  return (
    <ListPage title="নিউজলেটার" actions={<><Bone className="h-9 w-52 rounded-xl" /><Bone className="h-9 w-32 rounded-xl" /></>} about="হোম পেজে যাঁরা ইমেইল দিয়েছেন। “নতুন ইমেইল” চেপে সবাইকে একসাথে নতুন পণ্য বা অফারের খবর পাঠাতে পারবেন।" filters={{ search: "ইমেইলের যেকোনো অংশ", boxes: ["date"] }}>
      <Rows
        columns={[{ header: "ইমেইল", cell: (i) => <Line w={cn("h-3", i % 2 ? "w-52" : "w-44")} /> }, { header: "কবে দিয়েছেন", cell: () => <Line w="w-40" /> }, { header: "কাজ", cell: () => <span className="flex justify-end"><Tools n={2} /></span>, className: "text-right" }]}
        card={(i) => <div className="flex items-center justify-between"><span><Line w={i % 2 ? "w-44" : "w-36"} className="text-base" /><Line w="w-32" className="text-xs" /></span><Tools n={2} /></div>}
      />
    </ListPage>
  );
}

const Preview = ({ title }: { title: string }) => <Panel title={title}><div className="bg-surface flex h-[28rem] flex-col items-center rounded-xl px-4 pt-8 ring-1 ring-black/5"><div className="w-full max-w-md flex-1 overflow-hidden rounded-t-2xl bg-white"><Bone className="h-24 rounded-none" /><div className="space-y-4 p-7"><Bone className="h-5 w-3/5" /><Bone /><Bone className="w-4/5" /><div className="grid grid-cols-2 gap-3"><Bone className="h-32 rounded-xl" /><Bone className="h-32 rounded-xl" /></div></div></div></div></Panel>;

export function LetterBones() {
  return (
    <Page title="নতুন ইমেইল" back={{ href: "/admin/newsletter", label: "নিউজলেটার" }}>
      <div className={TWO_COLUMNS}>
        <div className="space-y-5"><Panel title="কী লিখবেন"><div className="space-y-4"><Field label="বিষয়" value={false} hint /><Field label="লেখা" box="h-52" value={false} hint /></div></Panel><Panel title="কোন পণ্য দেখাবেন"><p className="text-muted -mt-2 mb-3 text-sm">না দিলেও চলে। ছবি, আজকের দাম আর পণ্যের লিংক ইমেইলে বসে যাবে।</p><SearchBox text="পণ্যের নাম" /><Choices n={6} box="max-h-80" /></Panel></div>
        <div className="space-y-5"><Preview title="ইমেইলটি এমন দেখাবে" /><Panel title="আগে নিজেকে পাঠিয়ে দেখুন"><div className="flex flex-col gap-3 sm:flex-row sm:items-end"><div className="flex-1"><Field label="কোন ইমেইলে" /></div><Bone className="h-12 shrink-0 rounded-xl sm:w-32" /></div></Panel><Bone className="h-14 rounded-xl" /></div>
      </div>
    </Page>
  );
}

export function CampaignBones() {
  return (
    <Page title={<Line w="h-6 w-64" className="text-2xl" />} back={{ href: "/admin/newsletter", label: "নিউজলেটার" }} about={<Line w="w-40" />}>
      <div className={TWO_COLUMNS}>
        <Panel><Line w="h-4 w-32" className="text-base" /><Bone className="mt-4 h-2.5 rounded-full" /><div className="mt-4 grid grid-cols-3 gap-2">{["গেছে", "বাকি", "যায়নি"].map((t) => <div key={t} className="bg-surface flex flex-col items-center rounded-xl px-2 py-3"><span className="text-muted text-xs">{t}</span><Line w="h-4 w-8" className="text-xl" /></div>)}</div></Panel>
        <Preview title="যে ইমেইল গেছে" />
      </div>
    </Page>
  );
}

export function SettingsBones() {
  return (
    <Page title="সেটিংস">
      <div className="max-w-3xl space-y-5">
        <Panel title="ডেলিভারি চার্জ"><div className="grid grid-cols-2 gap-4"><Field label="ঢাকার ভেতরে (৳)" /><Field label="ঢাকার বাইরে (৳)" /></div></Panel>
        <Panel title="দোকানের যোগাযোগ"><p className="text-muted -mt-2 mb-4 text-sm">সাইটে আর ইনভয়েসে দেখাবে। কোনোটা খালি রাখলে সেটা সাইটে থাকবে না।</p><div className="grid gap-4 sm:grid-cols-2"><Field label="মোবাইল নম্বর" /><Field label="WhatsApp নম্বর" /><Field label="ইমেইল" /><Field label="Facebook পেজ" hint /><div className="sm:col-span-2"><Field label="ঠিকানা" /></div></div></Panel>
        <Panel title="নতুন অর্ডারের খবর"><Field label="কোন ইমেইলে যাবে" hint /></Panel>
        <Button className="w-28" />
      </div>
    </Page>
  );
}

export function MyProfileBones() {
  return (
    <Page title="আমার প্রোফাইল">
      <div className="max-w-3xl space-y-5">
        <PhotoBones />
        <div className={box}><Head title="আপনার তথ্য" /><div className="grid gap-4 sm:grid-cols-2"><Box label="আপনার নাম" /><Box label="মোবাইল নম্বর" /></div><Button className="mt-5 w-28" /></div>
        <PasswordBones />
        <div className={box}><Head title="লগইন ইমেইল" text="এই ইমেইল দিয়ে লগইন করেন, আর পাসওয়ার্ড ভুলে গেলে কোডও এখানেই আসে" /><div className="flex flex-wrap items-center justify-between gap-3"><Line w="w-44" className="text-base" /><Button className="w-36" /></div></div>
      </div>
    </Page>
  );
}
