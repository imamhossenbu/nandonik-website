"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Heart, LayoutDashboard, LogIn, Package, PackageSearch, UserRound } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useHydrated } from "@/lib/hooks/useHydrated";
import { useProfileStore } from "@/store/profile";

const ITEMS = [
  { href: "/dashboard", label: "ড্যাশবোর্ড", icon: LayoutDashboard },
  { href: "/dashboard/orders", label: "আমার অর্ডার", icon: Package },
  { href: "/dashboard/track", label: "অর্ডার ট্র্যাক", icon: PackageSearch },
  { href: "/dashboard/wishlist", label: "উইশলিস্ট", icon: Heart },
  { href: "/dashboard/profile", label: "প্রোফাইল", icon: UserRound },
];

/** Desktop header dropdown that leads into the customer dashboard. */
export function AccountMenu({ className }: { className?: string }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const hydrated = useHydrated();
  const name = useProfileStore((s) => s.profile?.name);

  // Close when the route changes.
  const [seenPath, setSeenPath] = useState(pathname);
  if (seenPath !== pathname) {
    setSeenPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onDown = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  const greeting = hydrated && name ? name.split(" ")[0] : "অতিথি";

  return (
    <div ref={root} className={`relative ${className ?? ""}`}>
      <button
        type="button"
        aria-label="আমার অ্যাকাউন্ট"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="text-navy flex h-11 items-center gap-1.5 rounded-full px-3 text-[15px] transition-colors hover:bg-sky/60"
      >
        <UserRound className="h-5 w-5" />
        <span className="hidden lg:inline">অ্যাকাউন্ট</span>
        <ChevronDown className={`hidden h-4 w-4 transition-transform lg:block ${open ? "rotate-180" : ""}`} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            aria-label="অ্যাকাউন্ট মেনু"
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.16 }}
            className="absolute top-full right-0 z-50 mt-2 w-64 origin-top-right rounded-xl bg-white p-2 shadow-pop ring-1 ring-black/5"
          >
            <div className="px-3 pt-2 pb-3">
              <p className="text-ink font-semibold">হ্যালো, {greeting}</p>
              <p className="text-muted text-xs">আপনার অর্ডার, ঠিকানা আর উইশলিস্ট এক জায়গায়</p>
            </div>
            <div className="border-hairline border-t pt-1.5">
              {ITEMS.map(({ href, label, icon: Icon }) => (
                <Link key={href} role="menuitem" href={href} className="text-ink flex items-center gap-3 rounded-lg px-3 py-2.5 text-[15px] hover:bg-surface">
                  <Icon className="text-muted h-4.5 w-4.5" />
                  {label}
                </Link>
              ))}
            </div>
            <div className="border-hairline mt-1.5 border-t pt-1.5">
              <Link role="menuitem" href="/account" className="text-cta flex items-center gap-3 rounded-lg px-3 py-2.5 text-[15px] font-medium hover:bg-surface">
                <LogIn className="h-4.5 w-4.5" />
                লগইন / রেজিস্টার
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
