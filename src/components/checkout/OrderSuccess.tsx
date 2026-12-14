"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Check, PackageSearch, PhoneCall } from "lucide-react";
import Skeleton from "react-loading-skeleton";
import { ButtonLink } from "@/components/ui/Button";
import { getLastOrder } from "@/lib/api/orders";
import { formatPrice } from "@/lib/utils/format";
import type { Order } from "@/types";
import { OrderSummary } from "./OrderSummary";

export function OrderSuccess() {
  const router = useRouter();
  const [order, setOrder] = useState<Order | null | undefined>(undefined);

  useEffect(() => {
    const last = getLastOrder();
    if (!last) router.replace("/");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sessionStorage is only readable after mount
    setOrder(last);
  }, [router]);

  if (!order) return <Skeleton height={420} borderRadius="1.5rem" />;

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
      <p className="flex items-center justify-center gap-2 rounded-2xl bg-cream px-4 py-3 text-gray-700 ring-1 ring-gold/25">
        <PhoneCall className="text-navy h-5 w-5 shrink-0" />
        আমাদের প্রতিনিধি শীঘ্রই ফোন করে অর্ডার নিশ্চিত করবেন।
      </p>
      <div className="text-left">
        <OrderSummary items={order.items} subtotal={order.subtotal} deliveryCharge={order.deliveryCharge} zone={order.deliveryZone} />
      </div>
      <div className="flex flex-col justify-center gap-3 sm:flex-row">
        <ButtonLink href="/dashboard/orders" variant="navy" size="lg">
          <PackageSearch className="h-5 w-5" /> অর্ডার ট্র্যাক করুন
        </ButtonLink>
        <ButtonLink href="/shop" variant="cta" size="lg">আরও কেনাকাটা করুন</ButtonLink>
      </div>
      <p className="text-sm text-gray-500">অর্ডার নম্বরটি সংরক্ষণ করুন — যেকোনো ডিভাইস থেকে ট্র্যাক করতে লাগবে।</p>
    </div>
  );
}
