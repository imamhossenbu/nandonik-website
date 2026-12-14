import { BadgeCheck, RotateCcw, Truck, Zap } from "lucide-react";

const POINTS = [
  { icon: Truck, title: "ক্যাশ অন ডেলিভারি", text: "পণ্য হাতে পেয়ে টাকা দিন" },
  { icon: BadgeCheck, title: "১০০% কোয়ালিটি গ্যারান্টি", text: "যাচাই করা প্রিমিয়াম পণ্য" },
  { icon: RotateCcw, title: "সহজ রিটার্ন", text: "সমস্যা হলে ৭ দিনের মধ্যে" },
  { icon: Zap, title: "দ্রুত ডেলিভারি", text: "ঢাকায় ১–২, বাইরে ২–৪ দিন" },
];

export function TrustRow() {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
      {POINTS.map(({ icon: Icon, title, text }) => (
        <div key={title} className="flex items-center gap-3 rounded-2xl bg-white p-4 ring-1 ring-navy/5 shadow-[0_4px_16px_-8px_rgba(30,58,95,0.15)] sm:p-5">
          <span className="bg-brand-gradient grid h-11 w-11 shrink-0 place-items-center rounded-full ring-1 ring-gold/30 sm:h-12 sm:w-12">
            <Icon className="text-navy h-5 w-5" />
          </span>
          <div>
            <p className="text-navy text-sm font-semibold sm:text-base">{title}</p>
            <p className="text-xs text-gray-500 sm:text-sm">{text}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
