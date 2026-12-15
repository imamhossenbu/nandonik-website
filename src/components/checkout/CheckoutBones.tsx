import { Package } from "lucide-react";
import { Bone, Line, Loading, times, uneven } from "@/components/ui/Bone";

const Field = ({ label, hint }: { label: string; hint?: string }) => <div className="space-y-1.5"><p className="text-navy text-sm font-semibold">{label}</p><div className="border-navy/15 h-12 rounded-xl border bg-white p-4"><Bone className="w-2/5" /></div>{hint && <p className="text-xs text-gray-600">{hint}</p>}</div>;
const Section = ({ step, title, children }: { step: number; title: string; children: React.ReactNode }) => (
  <div className="rounded-2xl bg-white p-5 ring-1 ring-navy/8 shadow-soft sm:p-7">
    <div className="mb-5 flex items-center gap-3"><span className="bg-navy grid h-10 w-10 place-items-center rounded-xl font-bold text-white">{step}</span><p className="text-navy text-lg font-bold">{title}</p></div>
    <div className="space-y-4">{children}</div>
  </div>
);

/** The dark-headed box with what is bought and what it costs. */
export function SummaryBones() {
  return (
    <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-navy/8 shadow-soft">
      <div className="bg-navy flex items-center gap-2 px-5 py-4 text-lg font-bold text-white sm:px-6"><Package className="text-gold h-5 w-5" /> অর্ডার সারাংশ</div>
      <div className="space-y-4 p-5 sm:p-6">
        {times(2).map((i) => <div key={i} className="flex items-center gap-3"><Bone className="h-16 w-16 shrink-0 rounded-xl" /><div className="flex-1"><Line w={uneven(i)} /><Line w="h-2.5 w-16" className="mt-0.5 text-xs" /></div><Bone className="w-12" /></div>)}
        <div className="space-y-2.5 border-t border-dashed border-navy/15 pt-4 text-sm">
          {["সাবটোটাল", "ডেলিভারি চার্জ"].map((t) => <div key={t} className="flex items-center justify-between text-gray-600">{t}<Bone className="w-12" /></div>)}
          <div className="text-navy flex items-end justify-between rounded-xl bg-cream px-4 py-3 font-semibold ring-1 ring-gold/25"><span>মোট<span className="block text-xs font-normal text-gray-600">ডেলিভারি চার্জসহ</span></span><Bone className="mb-1 h-6 w-20" /></div>
        </div>
      </div>
    </div>
  );
}

export function CheckoutBones() {
  return (
    <Loading className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_420px] lg:gap-8">
      <div className="min-w-0 space-y-5">
        <Section step={1} title="যোগাযোগের তথ্য"><div className="grid gap-4 sm:grid-cols-2"><Field label="আপনার নাম" /><Field label="মোবাইল নম্বর" hint="এই নম্বরে ফোন করে অর্ডার কনফার্ম করা হবে" /></div></Section>
        <Section step={2} title="ডেলিভারি ঠিকানা"><div className="grid gap-4 sm:grid-cols-2"><Field label="জেলা" /><Field label="উপজেলা / থানা" /></div><Field label="পূর্ণ ঠিকানা" /><Field label="অতিরিক্ত নোট" /></Section>
        <Section step={3} title="পেমেন্ট পদ্ধতি"><div className="border-gold flex items-center gap-4 rounded-xl border-2 bg-cream/60 p-4"><Bone className="h-11 w-11 rounded-xl" /><div><p className="text-navy font-semibold">ক্যাশ অন ডেলিভারি</p><p className="text-sm text-gray-600">পণ্য হাতে পেয়ে, দেখে তারপর টাকা দিন</p></div></div></Section>
      </div>
      <div className="space-y-4"><SummaryBones /><Bone className="h-13 rounded-xl" /></div>
    </Loading>
  );
}

export function SuccessBones() {
  return (
    <Loading className="mx-auto max-w-2xl space-y-6">
      <Bone className="mx-auto h-24 w-24 rounded-full" />
      <div className="flex flex-col items-center"><Line w="h-7 w-80 max-w-full" className="text-3xl" /><Line w="h-3.5 w-56" className="mt-2 text-base" /></div>
      <Bone className="h-12 rounded-xl" />
      <SummaryBones />
      <div className="flex flex-col justify-center gap-3 sm:flex-row"><Bone className="h-13 rounded-xl sm:w-44" /><Bone className="h-13 rounded-xl sm:w-52" /></div>
    </Loading>
  );
}
