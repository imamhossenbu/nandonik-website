"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { Check, Package, PackageSearch, PhoneCall, UserRound } from "lucide-react";
import Skeleton from "react-loading-skeleton";
import { ButtonLink } from "@/components/ui/Button";
import { getLastOrder } from "@/lib/api/orders";
import { formatPrice } from "@/lib/utils/format";
import { useSessionStore } from "@/store/session";
import type { Order } from "@/types";
import { OrderSummary } from "./OrderSummary";

export function OrderSuccess() {
  const router = useRouter();
  const [order, setOrder] = useState<Order | null | undefined>(undefined);

  const status = useSessionStore((s) => s.status);

  useEffect(() => {
    const last = getLastOrder();
    if (!last) router.replace("/");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sessionStorage is only readable after mount
    setOrder(last);
  }, [router]);

  if (!order) return <Skeleton height={420} borderRadius="1rem" />;

  return (
    <div className="mx-auto max-w-2xl space-y-6 text-center">
      <motion.div
        initial={{ scale: 0, rotate: -90 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 200, damping: 14 }}
        className="mx-auto grid h-24 w-24 place-items-center rounded-full bg-emerald-500 text-white shadow-[0_8px_20px_-10px_rgba(16,185,129,0.45)]"
      >
        <Check className="h-12 w-12" strokeWidth={3} />
      </motion.div>
      <div>
        <h1 className="text-navy text-3xl font-bold">ধন্যবাদ! অর্ডার সম্পন্ন হয়েছে</h1>
        <p className="mt-2 text-gray-600">
          অর্ডার নম্বর: <strong className="text-navy font-latin">{order.orderNumber}</strong> · মোট {formatPrice(order.total)}
        </p>
      </div>
      <p className="flex items-center justify-center gap-2 rounded-xl bg-cream px-4 py-3 text-gray-700 ring-1 ring-gold/25">
        <PhoneCall className="text-navy h-5 w-5 shrink-0" />
        আমাদের প্রতিনিধি শীঘ্রই ফোন করে অর্ডার নিশ্চিত করবেন।
      </p>
      <div className="text-left">
        <OrderSummary items={order.items} subtotal={order.subtotal} deliveryCharge={order.deliveryCharge} zone={order.deliveryZone} />
      </div>
      <div className="flex flex-col justify-center gap-3 sm:flex-row">
        <ButtonLink href={status === "member" ? "/dashboard/orders" : "/orders"} variant="navy" size="lg">
          <Package className="h-5 w-5" /> আমার অর্ডার
        </ButtonLink>
        <ButtonLink href="/shop" variant="outline" size="lg">আরও কেনাকাটা করুন</ButtonLink>
      </div>
      {status === "guest" && <div data-testid="guest-note" className="bg-surface rounded-xl p-5 text-left sm:p-6">
        <p className="text-ink flex items-center gap-2 font-semibold">
          <UserRound className="h-5 w-5" /> আপনি গেস্ট হিসেবে অর্ডার করেছেন
        </p>
        <ul className="text-muted mt-3 space-y-2 text-[15px]">
          <li>• অর্ডারটি এই ডিভাইসে “আমার অর্ডার” পেজে সেভ থাকবে — সেখান থেকে স্ট্যাটাস দেখতে পারবেন।</li>
          <li>• অন্য ফোন বা কম্পিউটার থেকে দেখতে চাইলে অর্ডার নম্বর আর মোবাইল নম্বর দিয়ে ট্র্যাক করুন।</li>
          <li>• ওপরের অর্ডার নম্বরটি কোথাও লিখে রাখুন বা স্ক্রিনশট নিয়ে রাখুন।</li>
        </ul>
        <Link href="/order/track" className="text-cta mt-4 inline-flex items-center gap-1.5 text-[15px] font-medium hover:underline">
          <PackageSearch className="h-4.5 w-4.5" /> অন্য ডিভাইস থেকে ট্র্যাক করুন
        </Link>
      </div>}
    </div>
  );
}
