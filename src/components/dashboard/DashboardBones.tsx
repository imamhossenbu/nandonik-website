import { MapPin } from "lucide-react";
import { Bone, Line, Loading, times, uneven } from "@/components/ui/Bone";
import { cn } from "@/lib/utils/cn";

const card = "rounded-2xl bg-white p-5 ring-1 ring-navy/8 sm:p-6";
const Title = ({ children }: { children: React.ReactNode }) => <p className="text-navy mb-4 text-lg font-bold">{children}</p>;
const COLUMNS = "grid grid-cols-[minmax(0,1fr)] gap-5 sm:gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]";

export function OverviewBones() {
  return (
    <Loading className="space-y-5 sm:space-y-6">
      <div className="bg-surface rounded-2xl p-6 ring-1 ring-gold/20 sm:p-8">
        <Line w="w-28" /><Line w="h-6 w-64 max-w-full" className="mt-1 text-2xl sm:text-3xl" />
        <p className="mt-1 max-w-lg text-gray-600">আপনার অর্ডার, খরচ আর পছন্দের পণ্য — সব এক নজরে।</p>
        <div className="mt-5 flex gap-2.5"><Bone className="h-10 w-32 rounded-xl" /><Bone className="h-10 w-32 rounded-xl" /></div>
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{["মোট অর্ডার", "মোট কেনাকাটা", "চলমান অর্ডার", "উইশলিস্টে"].map((t) => <div key={t} className="rounded-xl bg-white p-4 ring-1 ring-navy/8 sm:p-5"><Bone className="h-10 w-10 rounded-xl" /><p className="mt-3 text-xs text-gray-600 sm:text-sm">{t}</p><Line w="h-5 w-16" className="text-xl sm:text-2xl" /></div>)}</div>
      <div className={COLUMNS}>
        <div className={card}>
          <Title>চলমান অর্ডার</Title><Line w="w-64 max-w-full" className="mb-5" />
          <div className="grid gap-5 md:grid-cols-4 md:gap-2">{times(4).map((i) => <div key={i} className="flex items-start gap-3 md:flex-col md:items-center"><Bone className="h-10 w-10 shrink-0 rounded-full" /><span className="flex flex-col md:items-center"><Line w="w-20" /><Line w="h-2.5 w-24" className="text-xs" /></span></div>)}</div>
        </div>
        <div className={card}><Title>মাসিক খরচ</Title><div className="flex h-40 items-end gap-3">{["h-1/4", "h-2/5", "h-1/5", "h-3/5", "h-1/3", "h-4/5"].map((h) => <div key={h} className="flex h-full flex-1 items-end justify-center"><Bone className={cn("w-full max-w-10 rounded-t-lg rounded-b-none", h)} /></div>)}</div><div className="mt-2 flex justify-around border-t border-navy/8 pt-2">{times(6).map((i) => <Line key={i} w="h-2 w-6" className="text-xs" />)}</div></div>
      </div>
      <div className={COLUMNS}>
        <div className={card}><Title>সাম্প্রতিক অর্ডার</Title><ul className="divide-y divide-navy/6">{times(3).map((i) => <li key={i} className="flex items-center gap-3 py-3"><Bone className="h-12 w-12 shrink-0 rounded-xl" /><span className="min-w-0 flex-1"><Line w="w-24" /><Line w={cn("max-w-full", uneven(i + 3))} className="text-xs" /></span><span className="flex flex-col items-end"><Line w="w-14" /><Bone className="mt-0.5 h-5 w-18 rounded-full" /></span></li>)}</ul></div>
        <div className={cn(card, "self-start")}><Title>যা বেশি কেনেন</Title><div className="space-y-3">{times(3).map((i) => <div key={i}><div className="mb-1 flex justify-between"><Line w="w-14" /><Line w="w-6" /></div><Bone className="h-2 rounded-full" /></div>)}</div></div>
      </div>
    </Loading>
  );
}

export function AddressesBones() {
  return (
    <Loading className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3"><Line w="w-64 max-w-full" /><Bone className="h-9 w-32 rounded-xl" /></div>
      <div className="grid gap-4 md:grid-cols-2">
        {times(2).map((i) => (
          <div key={i} className="rounded-xl bg-white p-5 ring-1 ring-black/5">
            <div className="flex items-start gap-3"><span className="bg-surface text-muted/50 grid h-11 w-11 shrink-0 place-items-center rounded-xl"><MapPin className="h-5 w-5" /></span><div className="flex-1"><Line w="h-3.5 w-36" className="text-base" /><Line w="w-44 max-w-full" className="mt-0.5" /><Line w="w-40 max-w-full" className="mt-1.5" /></div></div>
            <div className="border-hairline/70 mt-4 flex items-center gap-4 border-t pt-3"><Line w="w-28" className="mr-auto h-8" /><Bone className="w-12" /><Bone className="w-12" /></div>
          </div>
        ))}
      </div>
    </Loading>
  );
}

export const Field = ({ label }: { label: string }) => <div className="space-y-1.5"><p className="text-navy text-sm font-semibold">{label}</p><div className="border-navy/15 flex h-12 items-center rounded-xl border bg-white px-4"><Bone className="w-2/5" /></div></div>;
export const Head = ({ title, text }: { title: string; text?: string }) => <div className="mb-5 flex items-start gap-3"><Bone className="h-10 w-10 shrink-0 rounded-xl" /><div><p className="text-ink text-lg font-semibold">{title}</p>{text && <p className="text-muted text-sm">{text}</p>}</div></div>;

export const box = "rounded-2xl bg-white p-5 ring-1 ring-black/5 sm:p-7";
export const PhotoBones = () => (
  <div className={cn(box, "flex flex-col items-center gap-5 sm:flex-row")}><Bone className="h-24 w-24 shrink-0 rounded-full" /><div className="flex flex-col items-center sm:items-start"><p className="text-ink font-semibold">প্রোফাইল ছবি</p><p className="text-muted text-sm">JPG, PNG বা WebP · সর্বোচ্চ 5MB</p><Bone className="mt-3 h-10 w-40 rounded-xl" /></div></div>
);
export const PasswordBones = () => (
  <div className={box}>
    <Head title="পাসওয়ার্ড পরিবর্তন" text="কমপক্ষে 8 অক্ষর · অক্ষর আর সংখ্যা মিলিয়ে দিলে ভালো" />
    <div className="space-y-4"><Field label="বর্তমান পাসওয়ার্ড" /><div className="grid gap-4 sm:grid-cols-2"><Field label="নতুন পাসওয়ার্ড" /><Field label="নতুন পাসওয়ার্ড আবার দিন" /></div><Bone className="h-11 w-44 rounded-xl" /></div>
  </div>
);

export function ProfileBones() {
  return (
    <Loading className="space-y-5">
      <PhotoBones />
      <div className={box}>
        <Head title="ব্যক্তিগত তথ্য" text="নাম আর নম্বর চেকআউটে আপনা-আপনি বসে যায়" />
        <div className="space-y-5"><div className="grid gap-4 sm:grid-cols-2">{["আপনার নাম", "মোবাইল নম্বর", "ইমেইল", "জন্মতারিখ"].map((l) => <Field key={l} label={l} />)}</div><div><p className="text-navy mb-2 text-sm font-semibold">লিঙ্গ</p><div className="flex gap-2"><Bone className="h-9 w-18 rounded-full" /><Bone className="h-9 w-16 rounded-full" /><Bone className="h-9 w-28 rounded-full" /></div></div><Bone className="h-11 w-32 rounded-xl" /></div>
      </div>
      <PasswordBones />
    </Loading>
  );
}
