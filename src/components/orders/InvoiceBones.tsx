import { LogoMark, Wordmark } from "@/components/layout/LogoMark";
import { Bone, Line, times } from "@/components/ui/Bone";

/** The invoice sheet before the order has come. */
export function InvoiceBones() {
  return (
    <div className="text-ink mx-auto max-w-[210mm] rounded-2xl bg-white p-6 text-sm ring-1 ring-black/5 sm:p-10">
      <div className="flex flex-wrap items-start justify-between gap-6 border-b-2 border-[#1e3a5f] pb-6">
        <div><div className="text-brand flex items-center gap-2.5"><LogoMark className="h-11 w-auto" /><Wordmark className="h-8 w-auto" /></div><Line w="w-36" className="mt-3" /></div>
        <div className="flex flex-col items-end"><p className="text-2xl font-bold">ইনভয়েস</p><Line w="w-24" className="mt-1" /><Line w="w-28" /></div>
      </div>
      <div className="py-6"><p className="text-muted text-xs">প্রাপক</p><Line w="h-3.5 w-32" className="mt-1 text-base" /><Line w="w-28" /><Line w="w-52" /></div>
      <table className="w-full text-left">
        <thead><tr className="bg-surface"><th className="py-2.5 pl-3 font-semibold">পণ্য</th><th className="px-2 text-right font-semibold">দাম</th><th className="px-2 text-right font-semibold">পরিমাণ</th><th className="pr-3 text-right font-semibold">মোট</th></tr></thead>
        <tbody>{times(2).map((i) => <tr key={i} className="border-b border-black/10"><td className="py-3 pl-3"><Line w={i ? "w-16 sm:w-48" : "w-14 sm:w-40"} /></td><td className="px-2"><Line w="w-10" className="justify-end" /></td><td className="px-2"><Line w="w-4" className="justify-end" /></td><td className="pr-3"><Line w="w-12" className="justify-end" /></td></tr>)}</tbody>
      </table>
      <div className="mt-5 ml-auto w-64 space-y-1.5 pr-3">
        {["সাবটোটাল", "ডেলিভারি চার্জ"].map((t) => <div key={t} className="text-muted flex items-center justify-between">{t}<Bone className="w-12" /></div>)}
        <div className="flex items-center justify-between border-t border-black/30 pt-2 text-lg font-bold">মোট দিতে হবে<Bone className="h-4 w-16" /></div>
      </div>
      <p className="text-muted mt-8 border-t border-black/10 pt-4 text-center">পেমেন্ট: ক্যাশ অন ডেলিভারি · নান্দনিক থেকে কেনাকাটার জন্য ধন্যবাদ</p>
    </div>
  );
}
