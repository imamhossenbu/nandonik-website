"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { CheckCircle2, MapPin, MapPinned, Plus, Star } from "lucide-react";
import { useMemo } from "react";
import toast from "react-hot-toast";
import Skeleton from "react-loading-skeleton";
import { ButtonLink } from "@/components/ui/Button";
import { useHydrated } from "@/lib/hooks/useHydrated";
import { savedAddresses, type SavedAddress } from "@/lib/orders/stats";
import { cn } from "@/lib/utils/cn";
import { formatDate, formatNumber } from "@/lib/utils/format";
import { useOrdersStore } from "@/store/orders";
import { useProfileStore, type Profile } from "@/store/profile";

const sameAddress = (a: SavedAddress, p: Profile | null) =>
  !!p && a.district === p.district && (a.upazila ?? "") === p.upazila && a.address === p.address.trim();

export function AddressesView() {
  const hydrated = useHydrated();
  const orders = useOrdersStore((s) => s.orders);
  const profile = useProfileStore((s) => s.profile);
  const save = useProfileStore((s) => s.save);

  const list = useMemo(() => {
    const fromOrders = savedAddresses(orders);
    // The profile address may never have been used for an order: show it too.
    if (profile && !fromOrders.some((a) => sameAddress(a, profile))) {
      fromOrders.unshift({ key: "profile", district: profile.district, upazila: profile.upazila, address: profile.address, lastUsed: "", timesUsed: 0 });
    }
    return fromOrders;
  }, [orders, profile]);

  if (!hydrated) return <Skeleton count={2} height={140} className="mb-4" borderRadius="1.5rem" />;

  if (list.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-3xl bg-white px-6 py-14 text-center ring-1 ring-navy/8">
        <span className="bg-brand-gradient grid h-16 w-16 place-items-center rounded-full ring-1 ring-gold/30"><MapPinned className="text-navy h-8 w-8" strokeWidth={1.6} /></span>
        <p className="text-navy text-lg font-bold">কোনো ঠিকানা সেভ নেই</p>
        <p className="max-w-sm text-sm text-gray-500">প্রোফাইলে ঠিকানা দিন অথবা একটি অর্ডার করুন — ঠিকানা এখানে জমা থাকবে।</p>
        <ButtonLink href="/dashboard/profile" variant="navy"><Plus className="h-4 w-4" /> ঠিকানা যোগ করুন</ButtonLink>
      </div>
    );
  }

  const makeDefault = (a: SavedAddress) => {
    const base = profile ?? { name: "", phone: "" };
    if (!profile) {
      const last = orders.find((o) => o.district === a.district && o.address.trim() === a.address);
      Object.assign(base, { name: last?.customerName ?? "", phone: last?.phone ?? "" });
    }
    save({ name: base.name, phone: base.phone, district: a.district, upazila: a.upazila ?? "", address: a.address });
    toast.success("ডিফল্ট ঠিকানা বদলানো হয়েছে");
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        <AnimatePresence initial={false}>
          {list.map((a, i) => {
            const isDefault = sameAddress(a, profile);
            return (
              <motion.article
                layout
                key={a.key}
                data-testid="address-card"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className={cn("relative flex flex-col rounded-3xl bg-white p-5 ring-1 transition", isDefault ? "ring-2 ring-gold" : "ring-navy/8 hover:ring-navy/20")}
              >
                <div className="flex items-start gap-3">
                  <span className={cn("grid h-11 w-11 shrink-0 place-items-center rounded-xl", isDefault ? "bg-gold-light text-navy" : "bg-sky/50 text-navy")}>
                    <MapPin className="h-5 w-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-navy font-bold">{a.upazila ? `${a.upazila}, ${a.district}` : a.district}</p>
                    <p className="mt-0.5 text-sm text-gray-600">{a.address}</p>
                  </div>
                  {isDefault && (
                    <span className="bg-gold-light text-navy inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold">
                      <Star className="h-3 w-3 fill-current" />
                      ডিফল্ট
                    </span>
                  )}
                </div>
                <div className="mt-4 flex items-center justify-between gap-3 border-t border-navy/6 pt-3 text-xs text-gray-500">
                  <span>{a.timesUsed > 0 ? `${formatNumber(a.timesUsed)} বার ব্যবহার · শেষ ${formatDate(a.lastUsed)}` : "প্রোফাইল থেকে"}</span>
                  {isDefault ? (
                    <span className="flex items-center gap-1 font-semibold text-emerald-600"><CheckCircle2 className="h-3.5 w-3.5" /> চেকআউটে বসবে</span>
                  ) : (
                    <button type="button" onClick={() => makeDefault(a)} className="text-navy hover:bg-sky/50 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition">
                      ডিফল্ট করুন
                    </button>
                  )}
                </div>
              </motion.article>
            );
          })}
        </AnimatePresence>
      </div>
      <p className="text-sm text-gray-500">ডিফল্ট ঠিকানাটি চেকআউটে আপনা-আপনি বসে যায়। নতুন ঠিকানা দিতে <Link href="/dashboard/profile" className="text-navy font-semibold underline-offset-2 hover:underline">প্রোফাইল</Link> এডিট করুন।</p>
    </div>
  );
}
