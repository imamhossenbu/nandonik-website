"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { useMemo, useRef, useState } from "react";
import Skeleton from "react-loading-skeleton";
import { CalendarDays, ChevronDown, CloudOff, PackageOpen, PackageSearch, ShoppingBag, Truck, Wallet } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { Pagination } from "@/components/ui/Pagination";
import { useFreshOrders } from "@/lib/hooks/useFreshOrders";
import { useHydrated } from "@/lib/hooks/useHydrated";
import { cn } from "@/lib/utils/cn";
import { formatDate, formatNumber, formatPrice } from "@/lib/utils/format";
import { useOrdersStore } from "@/store/orders";
import type { Order } from "@/types";
import { OrderDetails } from "./OrderDetails";
import { isActive, STATUS_BADGE } from "./status";

const TABS = [
  { key: "all", label: "সব অর্ডার", match: () => true },
  { key: "active", label: "চলমান", match: (o: Order) => isActive(o.status) },
  { key: "done", label: "সম্পন্ন", match: (o: Order) => o.status === "delivered" },
  { key: "cancelled", label: "বাতিল", match: (o: Order) => o.status === "cancelled" },
] as const;
const ORDERS_PAGE = 10;
type TabKey = (typeof TABS)[number]["key"];

function Stat({ icon: Icon, label, value, testId, tone }: { icon: React.ComponentType<{ className?: string }>; label: string; value: string; testId: string; tone: string }) {
  return (
    <div className="flex items-center gap-3 rounded-xl bg-white p-4 ring-1 ring-navy/8 transition hover:-translate-y-0.5 hover:shadow-soft">
      <span className={cn("grid h-11 w-11 shrink-0 place-items-center rounded-xl", tone)}>
        <Icon className="h-5 w-5" />
      </span>
      <div className="min-w-0">
        <p className="text-xs text-gray-600">{label}</p>
        <p data-testid={testId} className="text-navy truncate text-xl font-extrabold">{value}</p>
      </div>
    </div>
  );
}

function OrderCard({ order, index }: { order: Order; index: number }) {
  const [open, setOpen] = useState(false);
  const badge = STATUS_BADGE[order.status];
  const qty = order.items.reduce((n, i) => n + i.qty, 0);
  return (
    <motion.article
      layout
      data-testid="order-card"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.35, delay: Math.min(index, 6) * 0.05, ease: [0.22, 1, 0.36, 1] }}
      className={cn("overflow-hidden rounded-2xl bg-white ring-1 transition-shadow", open ? "shadow-soft ring-gold/30" : "ring-navy/8 hover:shadow-soft")}
    >
      <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:p-5">
        <div className="flex -space-x-3">
          {order.items.slice(0, 3).map((i) => (
            <div key={`${i.productId}-${i.variantId}`} className="relative h-14 w-14 overflow-hidden rounded-xl bg-sky/40 ring-2 ring-white">
              <Image src={i.image} alt={i.name} fill sizes="56px" className="object-cover" />
            </div>
          ))}
          {order.items.length > 3 && (
            <span className="bg-navy grid h-14 w-14 place-items-center rounded-xl text-sm font-bold text-white ring-2 ring-white">+{order.items.length - 3}</span>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-navy font-latin font-bold">{order.orderNumber}</p>
            <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1", badge.cls)}>{badge.label}</span>
          </div>
          <p className="mt-1 line-clamp-1 text-sm text-gray-600">{order.items.map((i) => i.name).join(", ")}</p>
          <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-600">
            <span className="flex items-center gap-1"><CalendarDays className="h-3.5 w-3.5" />{formatDate(order.createdAt)}</span>
            <span>{formatNumber(qty)}টি পণ্য</span>
            <span className="flex items-center gap-1"><Truck className="h-3.5 w-3.5" />{order.district}</span>
          </p>
        </div>
        <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end sm:gap-2">
          <p className="text-navy text-lg font-extrabold">{formatPrice(order.total)}</p>
          <button
            type="button"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="text-navy flex items-center gap-1 rounded-full bg-cream px-3.5 py-1.5 text-sm font-semibold ring-1 ring-gold/25 transition hover:bg-gold-light"
          >
            {open ? "বন্ধ করুন" : "বিস্তারিত"}
            <span className="sr-only"> — {order.orderNumber}</span>
            <motion.span animate={{ rotate: open ? 180 : 0 }}><ChevronDown className="h-4 w-4" /></motion.span>
          </button>
        </div>
      </div>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="details"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="border-t border-dashed border-navy/12 bg-[#fcfaf5] p-4 sm:p-5">
              <OrderDetails order={order} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.article>
  );
}

export function OrdersDashboard() {
  const hydrated = useHydrated();
  const { loading, failed } = useFreshOrders();
  const raw = useOrdersStore((s) => s.orders);
  const [tab, setTab] = useState<TabKey>("all");
  const [asked, setPage] = useState(1);
  const top = useRef<HTMLDivElement>(null);

  const orders = useMemo(() => [...raw].sort((a, b) => b.createdAt.localeCompare(a.createdAt)), [raw]);
  const stats = useMemo(() => {
    const kept = orders.filter((o) => o.status !== "cancelled");
    return {
      count: orders.length,
      spent: kept.reduce((n, o) => n + o.total, 0),
      active: orders.filter((o) => isActive(o.status)).length,
      items: kept.reduce((n, o) => n + o.items.reduce((m, i) => m + i.qty, 0), 0),
    };
  }, [orders]);

  if (!hydrated || (loading && raw.length === 0)) {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{[0, 1, 2, 3].map((i) => <Skeleton key={i} height={80} borderRadius="1rem" />)}</div>
        <Skeleton height={110} borderRadius="1rem" count={2} className="mb-3" />
      </div>
    );
  }

  if (failed && orders.length === 0) {
    return (
      <div role="alert" className="flex flex-col items-center gap-3 rounded-2xl bg-white px-6 py-14 text-center ring-1 ring-navy/8">
        <CloudOff className="text-muted h-10 w-10" strokeWidth={1.6} />
        <p className="text-navy text-lg font-bold">অর্ডারগুলো আনা যায়নি</p>
        <p className="text-sm text-gray-600">ইন্টারনেট সংযোগ দেখে পেজটি আবার খুলুন।</p>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center gap-4 rounded-2xl bg-white px-6 py-14 text-center ring-1 ring-navy/8">
        <span className="bg-brand-gradient grid h-20 w-20 place-items-center rounded-full ring-1 ring-gold/30"><PackageOpen className="text-navy h-9 w-9" strokeWidth={1.6} /></span>
        <div>
          <p className="text-navy text-lg font-bold">এখনো কোনো অর্ডার নেই</p>
          <p className="mt-1 max-w-sm text-sm text-gray-600">অর্ডার করলে এখানে সব দেখতে পাবেন — কবে কী কিনলেন, অর্ডার এখন কোথায়।</p>
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          <ButtonLink href="/shop" variant="cta"><ShoppingBag className="h-4.5 w-4.5" /> শপিং শুরু করুন</ButtonLink>
          <ButtonLink href="/order/track" variant="outline"><PackageSearch className="h-4.5 w-4.5" /> অর্ডার ট্র্যাক করুন</ButtonLink>
        </div>
      </motion.div>
    );
  }

  const found = orders.filter(TABS.find((t) => t.key === tab)!.match);
  const pages = Math.max(1, Math.ceil(found.length / ORDERS_PAGE));
  const page = Math.min(asked, pages);
  const shown = found.slice((page - 1) * ORDERS_PAGE, page * ORDERS_PAGE);

  return (
    <div className="space-y-6">
      <div data-testid="order-stats" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat icon={ShoppingBag} label="মোট অর্ডার" value={formatNumber(stats.count)} testId="stat-orders" tone="bg-sky/60 text-navy" />
        <Stat icon={Wallet} label="মোট কেনাকাটা" value={formatPrice(stats.spent)} testId="stat-spent" tone="bg-gold-light text-navy" />
        <Stat icon={Truck} label="চলমান অর্ডার" value={formatNumber(stats.active)} testId="stat-active" tone="bg-amber-50 text-amber-600" />
        <Stat icon={PackageOpen} label="কেনা পণ্য" value={formatNumber(stats.items)} testId="stat-items" tone="bg-emerald-50 text-emerald-600" />
      </div>

      <div ref={top} className="flex scroll-mt-28 flex-wrap items-center justify-between gap-3">
        <div role="tablist" aria-label="অর্ডার ফিল্টার" className="flex gap-1 overflow-x-auto rounded-full bg-white p-1 ring-1 ring-navy/8">
          {TABS.map((t) => {
            const n = orders.filter(t.match).length;
            const selected = tab === t.key;
            return (
              <button
                key={t.key}
                role="tab"
                type="button"
                aria-selected={selected}
                onClick={() => { setTab(t.key); setPage(1); }}
                className={cn("relative shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition-colors", selected ? "text-white" : "text-gray-600 hover:text-navy")}
              >
                {selected && <motion.span layoutId="orders-tab" className="bg-navy absolute inset-0 rounded-full" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
                <span className="relative">{t.label} <span className={cn("text-xs", selected ? "text-gold-light" : "text-gray-500")}>({formatNumber(n)})</span></span>
              </button>
            );
          })}
        </div>
        <Link href="/order/track" className="text-navy hover:text-gold flex items-center gap-1.5 text-sm font-semibold transition-colors">
          <PackageSearch className="h-4 w-4" /> নম্বর দিয়ে ট্র্যাক করুন
        </Link>
      </div>

      <motion.div layout className="space-y-3">
        <AnimatePresence mode="popLayout" initial={false}>
          {shown.map((o, i) => <OrderCard key={o.id} order={o} index={i} />)}
        </AnimatePresence>
        {shown.length === 0 && <p className="rounded-xl bg-white px-6 py-10 text-center text-sm text-gray-600 ring-1 ring-navy/8">এই তালিকায় কোনো অর্ডার নেই</p>}
      </motion.div>
      <Pagination page={page} pages={pages} onPage={(n) => { setPage(n); top.current?.scrollIntoView({ block: "start", behavior: "smooth" }); }} />
    </div>
  );
}
