"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, LayoutGrid, ShoppingBag, User } from "lucide-react";
import { useHydrated } from "@/lib/hooks/useHydrated";
import { formatNumber } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";
import { cartCount, useCartStore } from "@/store/cart";
import { useUiStore } from "@/store/ui";

const linkCls = "flex flex-1 flex-col items-center justify-center gap-0.5 text-[11px] font-medium";

function Nav({ pathname }: { pathname: string | null }) {
  const hydrated = useHydrated();
  const count = useCartStore((s) => cartCount(s.items));
  const openCart = useUiStore((s) => s.openCart);
  const active = (href: string) => (href === "/" ? pathname === "/" : pathname?.startsWith(href));
  const tone = (on: boolean | undefined) => (on ? "text-navy" : "text-gray-400");

  return (
    <nav aria-label="মোবাইল নেভিগেশন" className="pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-navy/10 bg-white/95 backdrop-blur md:hidden">
      <div className="flex h-16">
        <Link href="/" className={cn(linkCls, tone(active("/")))}><Home className="h-5 w-5" />হোম</Link>
        <Link href="/shop" className={cn(linkCls, tone(active("/shop") || active("/category")))}><LayoutGrid className="h-5 w-5" />শপ</Link>
        <button type="button" onClick={openCart} className={cn(linkCls, "relative text-gray-400")}>
          <span className="relative">
            <ShoppingBag className="h-5 w-5" />
            {hydrated && count > 0 && (
              <span className="bg-cta-gradient text-navy-dark absolute -top-2 -right-3 grid h-4.5 min-w-4.5 place-items-center rounded-full px-1 text-[10px] font-bold">
                {formatNumber(count)}
              </span>
            )}
          </span>
          কার্ট
        </button>
        <Link href="/dashboard" className={cn(linkCls, tone(active("/dashboard") || active("/account")))}><User className="h-5 w-5" />অ্যাকাউন্ট</Link>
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
