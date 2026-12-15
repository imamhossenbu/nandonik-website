"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Heart, LayoutDashboard, LogOut, MapPin, Package, PackageSearch, UserRound } from "lucide-react";
import { buttonClasses } from "@/components/ui/Button";
import { useLogout } from "@/lib/hooks/useLogout";
import { useSessionStore } from "@/store/session";
import { useHydrated } from "@/lib/hooks/useHydrated";
import { cn } from "@/lib/utils/cn";
import { formatNumber } from "@/lib/utils/format";
import { useOrdersStore } from "@/store/orders";
import { useWishlistStore } from "@/store/wishlist";

export const DASHBOARD_NAV = [
  { href: "/dashboard", label: "ওভারভিউ", icon: LayoutDashboard },
  { href: "/dashboard/orders", label: "আমার অর্ডার", icon: Package, count: "orders" },
  { href: "/dashboard/track", label: "অর্ডার ট্র্যাক", icon: PackageSearch },
  { href: "/dashboard/wishlist", label: "উইশলিস্ট", icon: Heart, count: "wishlist" },
  { href: "/dashboard/addresses", label: "ঠিকানা", icon: MapPin },
  { href: "/dashboard/profile", label: "প্রোফাইল", icon: UserRound },
] as const;

const isActive = (href: string, pathname: string | null) => (href === "/dashboard" ? pathname === href : !!pathname?.startsWith(href));

/** Vertical list on large screens, a scrolling tab row on phones. */
export function DashboardNavView({ pathname }: { pathname: string | null }) {
  const hydrated = useHydrated();
  const orders = useOrdersStore((s) => s.orders.length);
  const wishlist = useWishlistStore((s) => s.ids.length);
  const member = useSessionStore((s) => s.status === "member");
  const { logout, busy } = useLogout();
  const counts: Record<string, number> = { orders, wishlist };

  return (
    <nav aria-label="ড্যাশবোর্ড" className="-mx-4 overflow-x-auto px-4 [scrollbar-width:none] lg:mx-0 lg:overflow-visible lg:px-0">
      <ul className="flex gap-1.5 lg:flex-col lg:gap-1">
        {DASHBOARD_NAV.map((item) => {
          const active = isActive(item.href, pathname);
          const Icon = item.icon;
          const n = "count" in item ? counts[item.count] : 0;
          return (
            <li key={item.href} className="shrink-0">
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors lg:px-4 lg:py-3",
                  active ? "text-white" : "text-gray-600 hover:bg-cream hover:text-navy max-lg:bg-white max-lg:ring-1 max-lg:ring-navy/8",
                )}
              >
                {active && <motion.span layoutId="dash-nav" className="bg-navy absolute inset-0 rounded-xl" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
                <Icon className={cn("relative h-[18px] w-[18px]", active ? "text-gold" : "")} />
                <span className="relative whitespace-nowrap">{item.label}</span>
                {hydrated && n > 0 && (
                  <span className={cn("relative ml-auto rounded-full px-2 py-0.5 text-xs font-bold", active ? "bg-white/15 text-gold-light" : "bg-cream text-navy")}>
                    {formatNumber(n)}
                  </span>
                )}
              </Link>
            </li>
          );
        })}
        {member && (
          <li className="shrink-0 lg:mt-1 lg:border-t lg:border-black/5 lg:pt-2">
            <button type="button" disabled={busy} onClick={logout} className={buttonClasses({ variant: "danger", className: "w-full max-lg:h-10 max-lg:px-3.5 max-lg:text-sm" })}><LogOut className="h-[18px] w-[18px]" /> লগআউট</button>
          </li>
        )}
      </ul>
    </nav>
  );
}

export function DashboardNav() {
  return <DashboardNavView pathname={usePathname()} />;
}
