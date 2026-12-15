import { Bone, Line, Loading, times, uneven } from "@/components/ui/Bone";

/** The customer's orders before they have come. */
export function OrdersBones() {
  return (
    <Loading className="space-y-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{["মোট অর্ডার", "মোট কেনাকাটা", "চলমান অর্ডার", "কেনা পণ্য"].map((t) => <div key={t} className="flex items-center gap-3 rounded-xl bg-white p-4 ring-1 ring-navy/8"><Bone className="h-11 w-11 shrink-0 rounded-xl" /><div><p className="text-xs text-gray-600">{t}</p><Line w="h-4 w-14" className="text-xl" /></div></div>)}</div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex max-w-full gap-1 overflow-hidden rounded-full bg-white p-1 ring-1 ring-navy/8">{["সব অর্ডার", "চলমান", "সম্পন্ন", "বাতিল"].map((t, i) => <span key={t} className={i === 0 ? "bg-navy shrink-0 rounded-full px-5 py-2 text-sm font-semibold text-white" : "shrink-0 px-5 py-2 text-sm font-semibold text-gray-600"}>{t}</span>)}</div>
        <Line w="w-36" />
      </div>
      <div className="space-y-3">
        {times(3).map((i) => (
          <div key={i} className="flex flex-col gap-4 rounded-2xl bg-white p-4 ring-1 ring-navy/8 sm:flex-row sm:items-center sm:p-5">
            <div className="flex -space-x-3">{times(i % 2 ? 1 : 2).map((k) => <Bone key={k} className="h-14 w-14 rounded-xl ring-2 ring-white" />)}</div>
            <div className="min-w-0 flex-1"><div className="flex items-center gap-2"><Line w="h-3.5 w-24" className="text-base" /><Bone className="h-5 w-20 rounded-full" /></div><Line w={uneven(i + 3)} className="mt-1" /><Line w="h-2.5 w-48" className="mt-1 text-xs" /></div>
            <div className="flex items-center justify-between sm:flex-col sm:items-end sm:gap-2"><Line w="h-4 w-16" className="text-lg" /><Bone className="h-8 w-26 rounded-full" /></div>
          </div>
        ))}
      </div>
    </Loading>
  );
}
