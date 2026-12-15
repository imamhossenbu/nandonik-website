import { ArrowDownUp, ChevronDown, RotateCcw, SlidersHorizontal } from "lucide-react";
import { ProductGridSkeleton } from "@/components/product/ProductGrid";
import { Bone, Line, times } from "@/components/ui/Bone";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "./ShopView";

const Part = ({ title, children }: { title: string; children: React.ReactNode }) => <div className="border-b border-navy/8 pb-5 last:border-0 last:pb-0"><p className="text-navy mb-3 text-[15px] font-semibold">{title}</p>{children}</div>;
const Row = ({ round }: { round?: boolean }) => <div className="flex items-center gap-3 px-2 py-2"><Bone className={round ? "h-4 w-4 rounded-full" : "h-5 w-5"} /><Line w="w-20" /><Bone className="ml-auto h-5 w-7 rounded-full" /></div>;
const BARS = ["h-full", "h-3/5", "h-1/5", "h-2/5", "h-1/4", "h-4/5", "h-1/2", "h-1/3", "h-3/4", "h-2/3"];

/** The shop before the products have come: the same filters, bar and cards. */
export function ShopViewSkeleton({ title, lockCategory }: { title?: string; lockCategory?: boolean }) {
  return (
    <>
      <PageHeader title={title ?? <Line w="h-7 w-32" className="text-3xl sm:text-4xl" />} />
      <Container className="mt-6 grid gap-8 lg:grid-cols-[264px_1fr]">
        <aside className="hidden lg:block">
          <div className="space-y-5 rounded-xl bg-white p-5 ring-1 ring-navy/8">
            <div className="flex items-center justify-between"><p className="text-navy text-lg font-bold">ফিল্টার</p><span className="text-gold inline-flex items-center gap-1 text-sm font-semibold"><RotateCcw className="h-3.5 w-3.5" /> রিসেট</span></div>
            {!lockCategory && <Part title="ক্যাটাগরি"><div className="space-y-1">{times(5).map((i) => <Row key={i} round />)}</div></Part>}
            <Part title="দাম"><div className="mb-3 flex flex-wrap gap-2"><Bone className="h-7 w-24 rounded-full" /><Bone className="h-7 w-28 rounded-full" /></div><div className="flex h-14 items-end gap-1 px-2">{BARS.map((h) => <Bone key={h} className={`flex-1 rounded-b-none ${h}`} />)}</div><Bone className="mt-2 h-1.5 rounded-full" /><div className="mt-4 flex justify-between"><Bone className="h-7 w-14" /><Bone className="h-7 w-14" /></div></Part>
            <Part title="প্রাপ্যতা ও অফার"><Row /><Row /></Part>
          </div>
        </aside>
        <section className="min-w-0">
          <div className="mb-4 flex items-center justify-between gap-3 rounded-xl bg-white px-4 py-3 ring-1 ring-navy/8">
            <Line w="w-14 sm:w-28" />
            <div className="text-navy flex items-center gap-2 text-sm font-medium">
              <span className="border-navy/15 inline-flex h-10 items-center gap-2 rounded-full border px-4 lg:hidden"><SlidersHorizontal className="h-4 w-4" /> ফিল্টার</span>
              <span className="border-navy/15 inline-flex h-10 items-center gap-2 rounded-full border pr-3 pl-4"><ArrowDownUp className="h-4 w-4 text-gray-500" /><Bone className="w-10 sm:w-28" /><ChevronDown className="h-4 w-4" /></span>
            </div>
          </div>
          <div className="mb-5" />
          <ProductGridSkeleton count={12} />
        </section>
      </Container>
    </>
  );
}
