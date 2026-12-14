import { BadgeCheck, RotateCcw, Truck, Zap } from "lucide-react";

const POINTS = [
  { icon: Truck, title: "ক্যাশ অন ডেলিভারি", text: "পণ্য হাতে পেয়ে টাকা দিন" },
  { icon: BadgeCheck, title: "100% কোয়ালিটি গ্যারান্টি", text: "যাচাই করা প্রিমিয়াম পণ্য" },
  { icon: RotateCcw, title: "সহজ রিটার্ন", text: "সমস্যা হলে 7 দিনের মধ্যে" },
  { icon: Zap, title: "দ্রুত ডেলিভারি", text: "ঢাকায় 1–2, বাইরে 2–4 দিন" },
];

export function TrustRow() {
  return (
    <div className="bg-surface grid grid-cols-2 gap-x-4 gap-y-6 rounded-2xl px-5 py-6 sm:px-8 lg:grid-cols-4">
      {POINTS.map(({ icon: Icon, title, text }) => (
        <div key={title} className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:gap-3">
          <Icon className="text-ink h-7 w-7 shrink-0" strokeWidth={1.5} />
          <div>
            <p className="text-ink text-[15px] font-semibold">{title}</p>
            <p className="text-muted text-[13px] sm:text-sm">{text}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
