"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, CalendarDays, CircleCheckBig, Heart, MapPin, PackageOpen, PackageSearch, ShoppingBag, Truck, UserRound, Wallet } from "lucide-react";
import { useMemo } from "react";
import Skeleton from "react-loading-skeleton";
import { OrderTimeline } from "@/components/orders/OrderTimeline";
import { STATUS_BADGE } from "@/components/orders/status";
import { ButtonLink } from "@/components/ui/Button";
import { useShop } from "@/lib/shop-data";
import { useFreshOrders } from "@/lib/hooks/useFreshOrders";
import { useHydrated } from "@/lib/hooks/useHydrated";
import { categoryBreakdown, getOrderStats, isActiveStatus, monthlySpending } from "@/lib/orders/stats";
import { cn } from "@/lib/utils/cn";
import { formatDate, formatNumber, formatPrice } from "@/lib/utils/format";
import { useOrdersStore } from "@/store/orders";
import { defaultAddress, useAddressStore } from "@/store/addresses";
import { useProfileStore } from "@/store/profile";
import { useWishlistStore } from "@/store/wishlist";

const card = "rounded-2xl bg-white p-5 ring-1 ring-navy/8 sm:p-6";

function StatCard({ icon: Icon, label, value, testId, tone, delay }: { icon: React.ComponentType<{ className?: string }>; label: string; value: string; testId: string; tone: string; delay: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
      className="rounded-xl bg-white p-4 ring-1 ring-navy/8 transition hover:-translate-y-0.5 hover:shadow-soft sm:p-5"
    >
      <span className={cn("grid h-10 w-10 place-items-center rounded-xl", tone)}>
        <Icon className="h-5 w-5" />
      </span>
      <p className="mt-3 text-xs text-gray-600 sm:text-sm">{label}</p>
      <p data-testid={testId} className="text-navy truncate text-xl font-extrabold sm:text-2xl">{value}</p>
    </motion.div>
  );
}

function CardTitle({ title, href, linkLabel = "সব দেখুন" }: { title: string; href?: string; linkLabel?: string }) {
  return (
    <div className="mb-4 flex items-center justify-between gap-3">
      <h2 className="text-navy text-lg font-bold">{title}</h2>
      {href && (
        <Link href={href} className="text-navy hover:text-gold flex items-center gap-1 text-sm font-semibold transition-colors">
          {linkLabel} <ArrowRight className="h-4 w-4" />
        </Link>
      )}
    </div>
  );
}

function SpendingChart({ data }: { data: { key: string; label: string; total: number }[] }) {
  const reduce = useReducedMotion();
  const max = Math.max(...data.map((d) => d.total), 1);
  return (
    <div data-testid="spending-chart" role="img" aria-label={`গত ${data.length} মাসের খরচ: ${data.map((d) => `${d.label} ${formatPrice(d.total)}`).join(", ")}`}>
      <div className="flex h-40 items-end gap-2 sm:gap-3">
        {data.map((d, i) => (
          <div key={d.key} className="group flex h-full flex-1 flex-col items-center justify-end gap-1.5">
            <span className={cn("text-xs font-semibold transition-opacity", d.total ? "text-navy" : "text-transparent")}>{d.total ? formatPrice(d.total) : "-"}</span>
            <motion.div
              initial={reduce ? false : { height: 0 }}
              animate={{ height: `${Math.max((d.total / max) * 100, d.total ? 6 : 2)}%` }}
              transition={{ delay: 0.15 + i * 0.06, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className={cn("w-full max-w-10 rounded-t-lg", i === data.length - 1 ? "bg-cta" : d.total ? "bg-navy/80 group-hover:bg-navy" : "bg-navy/10")}
            />
          </div>
        ))}
      </div>
      <div className="mt-2 flex gap-2 border-t border-navy/8 pt-2 sm:gap-3">
        {data.map((d) => (
          <span key={d.key} className="flex-1 text-center text-xs text-gray-600">{d.label}</span>
        ))}
      </div>
    </div>
  );
}

export function Overview() {
  const hydrated = useHydrated();
  const { products, categories } = useShop();
  const { loading, failed } = useFreshOrders();
  const rawOrders = useOrdersStore((s) => s.orders);
  const profile = useProfileStore((s) => s.profile);
  const address = useAddressStore((s) => defaultAddress(s));
  const wishIds = useWishlistStore((s) => s.ids);

  const orders = useMemo(() => [...rawOrders].sort((a, b) => b.createdAt.localeCompare(a.createdAt)), [rawOrders]);
  const stats = useMemo(() => getOrderStats(orders), [orders]);
  // The clock is read only on the client: the prerendered shell shows a skeleton instead.
  const months = useMemo(() => (hydrated ? monthlySpending(orders, new Date(), 6) : []), [orders, hydrated]);
  const cats = useMemo(() => categoryBreakdown(orders, { products, categories }), [orders, products, categories]);
  const wished = useMemo(() => products.filter((p) => wishIds.includes(p.id)), [products, wishIds]);

  if (!hydrated || (loading && rawOrders.length === 0)) {
    return (
      <div className="space-y-5">
        <Skeleton height={150} borderRadius="1rem" />
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{[0, 1, 2, 3].map((i) => <Skeleton key={i} height={120} borderRadius="1rem" />)}</div>
        <Skeleton height={260} borderRadius="1rem" />
      </div>
    );
  }

  const active = orders.find((o) => isActiveStatus(o.status));
  const catMax = Math.max(...cats.map((c) => c.qty), 1);

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Welcome */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-2xl bg-surface p-6 ring-1 ring-gold/20 sm:p-8"
      >
        <p className="relative flex items-center gap-1.5 text-sm text-gray-600">
          <CalendarDays className="h-4 w-4" /> {formatDate(new Date().toISOString())}
        </p>
        <h1 className="text-navy relative mt-1 text-2xl font-bold sm:text-3xl">স্বাগতম{profile ? `, ${profile.name}` : ""}!</h1>
        <p className="relative mt-1 max-w-lg text-gray-600">আপনার অর্ডার, খরচ আর পছন্দের পণ্য — সব এক নজরে।</p>
        <div className="relative mt-5 flex flex-wrap gap-2.5">
          <ButtonLink href="/shop" variant="cta" size="sm" className="h-10 px-4"><ShoppingBag className="h-4 w-4" /> শপিং করুন</ButtonLink>
          <ButtonLink href="/dashboard/track" variant="outline" size="sm" className="h-10 px-4"><PackageSearch className="h-4 w-4" /> অর্ডার ট্র্যাক</ButtonLink>
          {!profile && <ButtonLink href="/dashboard/profile" variant="ghost" size="sm" className="h-10 px-4"><UserRound className="h-4 w-4" /> প্রোফাইল সেট করুন</ButtonLink>}
        </div>
      </motion.section>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard icon={ShoppingBag} label="মোট অর্ডার" value={formatNumber(stats.count)} testId="stat-orders" tone="bg-sky/60 text-navy" delay={0.05} />
        <StatCard icon={Wallet} label="মোট কেনাকাটা" value={formatPrice(stats.spent)} testId="stat-spent" tone="bg-gold-light text-navy" delay={0.1} />
        <StatCard icon={Truck} label="চলমান অর্ডার" value={formatNumber(stats.active)} testId="stat-active" tone="bg-amber-50 text-amber-600" delay={0.15} />
        <StatCard icon={Heart} label="উইশলিস্টে" value={formatNumber(wishIds.length)} testId="stat-wishlist" tone="bg-rose-50 text-rose-500" delay={0.2} />
      </div>

      {orders.length === 0 ? (
        <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className={cn(card, "flex flex-col items-center gap-3 py-12 text-center")}>
          <span className="bg-brand-gradient grid h-16 w-16 place-items-center rounded-full ring-1 ring-gold/30"><PackageOpen className="text-navy h-8 w-8" strokeWidth={1.6} /></span>
          <p className="text-navy text-lg font-bold">{failed ? "অর্ডারগুলো আনা যায়নি" : "এখনো কোনো অর্ডার নেই"}</p>
          <p className="max-w-sm text-sm text-gray-600">{failed ? "ইন্টারনেট সংযোগ দেখে পেজটি আবার খুলুন।" : "প্রথম অর্ডারটি করুন — এরপর এখানেই দেখবেন অর্ডার কোথায় আছে, কত খরচ হলো আর কী কী কিনলেন।"}</p>
          <ButtonLink href="/shop" variant="cta"><ShoppingBag className="h-4 w-4" /> শপিং শুরু করুন</ButtonLink>
        </motion.section>
      ) : (
        <>
          <div className="grid gap-5 sm:gap-6 xl:grid-cols-[1.6fr_1fr]">
            {/* Active order */}
            <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className={card} data-testid="active-order">
              {active ? (
                <>
                  <CardTitle title="চলমান অর্ডার" href="/dashboard/orders" linkLabel="বিস্তারিত" />
                  <div className="mb-5 flex flex-wrap items-center gap-2 text-sm">
                    <span className="text-navy font-latin font-bold">{active.orderNumber}</span>
                    <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1", STATUS_BADGE[active.status].cls)}>{STATUS_BADGE[active.status].label}</span>
                    <span className="text-gray-600">· {formatDate(active.createdAt)} · {formatPrice(active.total)}</span>
                  </div>
                  <OrderTimeline status={active.status} history={active.statusHistory ?? []} />
                </>
              ) : (
                <div className="flex h-full flex-col items-center justify-center gap-2 py-6 text-center">
                  <CircleCheckBig className="h-10 w-10 text-emerald-500" />
                  <p className="text-navy font-bold">কোনো চলমান অর্ডার নেই</p>
                  <p className="text-sm text-gray-600">আপনার সব অর্ডার সম্পন্ন হয়েছে।</p>
                </div>
              )}
            </motion.section>

            {/* Spending */}
            <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className={card}>
              <CardTitle title="মাসিক খরচ" />
              <SpendingChart data={months} />
            </motion.section>
          </div>

          <div className="grid gap-5 sm:gap-6 xl:grid-cols-[1.6fr_1fr]">
            {/* Recent orders */}
            <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className={card} data-testid="recent-orders">
              <CardTitle title="সাম্প্রতিক অর্ডার" href="/dashboard/orders" />
              <ul className="divide-y divide-navy/6">
                {orders.slice(0, 4).map((o) => (
                  <li key={o.id}>
                    <Link href="/dashboard/orders" className="group -mx-2 flex items-center gap-3 rounded-xl px-2 py-3 transition hover:bg-cream/60">
                      <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-sky/40">
                        <Image src={o.items[0].image} alt="" fill sizes="48px" className="object-cover" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="text-navy font-latin block text-sm font-bold">{o.orderNumber}</span>
                        <span className="block truncate text-xs text-gray-600">{formatDate(o.createdAt)} · {o.items.map((i) => i.name).join(", ")}</span>
                      </span>
                      <span className="text-right">
                        <span className="text-navy block text-sm font-bold">{formatPrice(o.total)}</span>
                        <span className={cn("mt-0.5 inline-block rounded-full px-2 py-0.5 text-xs font-semibold ring-1", STATUS_BADGE[o.status].cls)}>{STATUS_BADGE[o.status].label}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </motion.section>

            <div className="space-y-5 sm:space-y-6">
              {/* What they buy */}
              <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }} className={card}>
                <CardTitle title="যা বেশি কেনেন" />
                {cats.length === 0 ? (
                  <p className="text-sm text-gray-600">এখনো কোনো কেনাকাটা সম্পন্ন হয়নি।</p>
                ) : (
                  <ul className="space-y-3">
                    {cats.map((c, i) => (
                      <li key={c.slug}>
                        <div className="mb-1 flex justify-between text-sm">
                          <Link href={`/category/${c.slug}`} className="text-navy hover:text-gold font-medium">{c.name}</Link>
                          <span className="text-gray-600">{formatNumber(c.qty)}টি</span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-navy/6">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${(c.qty / catMax) * 100}%` }}
                            transition={{ delay: 0.4 + i * 0.08, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                            className="h-full rounded-full bg-navy"
                          />
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </motion.section>

              {/* Delivery address */}
              {address && (
                <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className={card}>
                  <CardTitle title="ডেলিভারি ঠিকানা" href="/dashboard/addresses" linkLabel="বদলান" />
                  <p className="flex gap-2 text-sm text-gray-700">
                    <MapPin className="text-gold mt-0.5 h-4 w-4 shrink-0" />
                    {address.address}, {address.upazila ? `${address.upazila}, ` : ""}{address.district}
                  </p>
                </motion.section>
              )}
            </div>
          </div>
        </>
      )}

      {/* Wishlist preview */}
      {wished.length > 0 && (
        <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }} className={card}>
          <CardTitle title="উইশলিস্ট" href="/dashboard/wishlist" />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {wished.slice(0, 4).map((p) => (
              <Link key={p.id} href={`/product/${p.slug}`} className="group">
                <span className="relative block aspect-square overflow-hidden rounded-xl bg-sky/40">
                  <Image src={p.images[0]} alt="" fill sizes="(min-width:640px) 160px, 45vw" className="object-cover transition duration-500 group-hover:scale-105" />
                </span>
                <span className="text-navy mt-2 line-clamp-1 block text-sm font-medium">{p.name}</span>
              </Link>
            ))}
          </div>
        </motion.section>
      )}
    </div>
  );
}
