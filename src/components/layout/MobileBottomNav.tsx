"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Home, LayoutGrid, Menu, ShoppingBag, UserRound } from "lucide-react";
import { useHydrated } from "@/lib/hooks/useHydrated";
import { formatNumber } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";
import { cartCount, useCartStore } from "@/store/cart";
import { useSessionStore } from "@/store/session";
import { useUiStore } from "@/store/ui";

const tab = "relative flex flex-1 flex-col items-center justify-center gap-1 text-xs font-medium transition-colors";

function Dot({ on }: { on: boolean }) {
  return on ? <motion.span layoutId="tab-dot" className="bg-navy absolute top-1 h-1 w-1 rounded-full" transition={{ type: "spring", stiffness: 500, damping: 35 }} /> : null;
}

function Nav({ pathname }: { pathname: string | null }) {
  const hydrated = useHydrated();
  const count = useCartStore((s) => cartCount(s.items));
  const member = useSessionStore((s) => s.status === "member");
  const openCart = useUiStore((s) => s.openCart);
  const openMenu = useUiStore((s) => s.openMenu);
  const menuOpen = useUiStore((s) => s.menuOpen);
  const on = (...prefixes: string[]) => !!pathname && prefixes.some((h) => (h === "/" ? pathname === "/" : pathname.startsWith(h)));
  const tone = (active: boolean) => (active ? "text-navy" : "text-muted");

  const home = on("/");
  const shop = on("/shop", "/category", "/search", "/product");
  const account = on("/dashboard", "/account", "/orders", "/order/");

  return (
    <nav aria-label="মোবাইল নেভিগেশন" className="pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-black/10 bg-white/85 backdrop-blur-xl backdrop-saturate-150 lg:hidden">
      <div className="mx-auto flex h-16 max-w-xl">
        <Link href="/" aria-current={home ? "page" : undefined} className={cn(tab, tone(home))}>
          <Dot on={home} />
          <Home className="h-6 w-6" strokeWidth={home ? 2.2 : 1.6} />
          হোম
        </Link>
        <Link href="/shop" aria-current={shop ? "page" : undefined} className={cn(tab, tone(shop))}>
          <Dot on={shop} />
          <LayoutGrid className="h-6 w-6" strokeWidth={shop ? 2.2 : 1.6} />
          শপ
        </Link>
        <button type="button" onClick={openMenu} aria-expanded={menuOpen} className={cn(tab, tone(menuOpen))}>
          <Menu className="h-6 w-6" strokeWidth={1.6} />
          মেনু
        </button>
        <button type="button" onClick={openCart} className={cn(tab, "text-muted")}>
          <span className="relative">
            <ShoppingBag className="h-6 w-6" strokeWidth={1.6} />
            {hydrated && count > 0 && (
              <span className="bg-cta absolute -top-1.5 -right-2.5 grid h-[18px] min-w-[18px] place-items-center rounded-full px-1 text-xs font-semibold text-white">
                {formatNumber(count)}
              </span>
            )}
          </span>
          কার্ট
        </button>
        <Link href={member ? "/dashboard" : "/account"} aria-current={account ? "page" : undefined} className={cn(tab, tone(account))}>
          <Dot on={account} />
          <UserRound className="h-6 w-6" strokeWidth={account ? 2.2 : 1.6} />
          অ্যাকাউন্ট
        </Link>
      </div>
    </nav>
  );
}

export function MobileBottomNav() {
  return <Nav pathname={usePathname()} />;
}

/** Static fallback while the pathname is not yet known (prerender). */
export function MobileBottomNavFallback() {
  return <Nav pathname={null} />;
}
