import { Plus, Truck } from "lucide-react";
import { Bone, Line, Loading, times } from "@/components/ui/Bone";

/** The product page before the product has come. */
export function ProductBones() {
  return (
    <Loading>
      <Line w="w-56" className="mb-4 sm:mb-6" />
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-14">
        <div className="-mx-4 flex items-start gap-4 sm:mx-0">
          <Bone className="aspect-[4/5] h-auto flex-1 rounded-none sm:rounded-2xl" />
          <div className="hidden w-20 flex-col gap-2.5 lg:flex">{times(3).map((i) => <Bone key={i} className="aspect-[4/5] h-auto rounded-lg" />)}</div>
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-3"><Line w="w-10" /><Bone className="h-5 w-12 rounded-full" /></div>
          <div className="mt-2 flex items-start justify-between gap-4"><Line w="h-7 w-64 max-w-full sm:h-9 sm:w-80" className="flex-1 text-[28px] leading-tight sm:text-[40px]" /><Bone className="mt-1 h-11 w-11 shrink-0 rounded-full" /></div>
          <div className="mt-3"><Line w="h-3.5 w-full" className="text-[17px] leading-relaxed" /><Line w="h-3.5 w-1/3" className="text-[17px] leading-relaxed" /></div>
          <div className="mt-6 space-y-6">
            <div><div className="flex items-center gap-3"><Bone className="h-8 w-28" /><Bone className="h-4 w-16" /><Bone className="h-7 w-14 rounded-full" /></div><Line w="w-36" className="mt-1.5" /></div>
            <div><Line w="w-12" className="mb-3" /><div className="flex gap-2.5">{times(3).map((i) => <Bone key={i} className="h-11 w-20 rounded-xl" />)}</div></div>
            <Line w="w-20" />
            <div className="flex items-center gap-4"><span className="text-ink text-sm font-semibold">পরিমাণ</span><Bone className="h-11 w-30 rounded-full" /></div>
            <div className="hidden grid-cols-2 gap-3 md:grid"><Bone className="h-13 rounded-xl" /><Bone className="h-13 rounded-xl" /></div>
          </div>
          <div className="bg-surface mt-6 rounded-xl p-4 sm:p-5">
            <div className="flex items-start gap-3"><Truck className="text-ink mt-0.5 h-5 w-5 shrink-0" /><Line w="w-64 max-w-full" className="flex-1" /></div>
            <div className="border-hairline/70 mt-4 flex gap-5 border-t pt-4">{times(3).map((i) => <Line key={i} />)}</div>
          </div>
          <div className="border-hairline mt-8 border-t">
            {["পণ্যের বিবরণ", "ডেলিভারি ও রিটার্ন", "অর্ডার কীভাবে করবেন"].map((t, i) => (
              <div key={t} className="border-hairline border-b">
                <p className="text-ink flex items-center justify-between py-4 text-[17px] font-semibold">{t}<Plus className="h-5 w-5" /></p>
                {i === 0 && <div className="space-y-2 pb-5"><Line w="h-3.5 w-11/12" /><Line w="h-3.5 w-2/5" /><Line w="h-3.5 w-1/2" /><Line w="h-3.5 w-1/3" /></div>}
              </div>
            ))}
          </div>
        </div>
      </div>
    </Loading>
  );
}
