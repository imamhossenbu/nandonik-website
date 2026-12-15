"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { useShop } from "@/lib/shop-data";
import { cn } from "@/lib/utils/cn";

const MAIN = [
  { href: "/", label: "হোম" },
  { href: "/shop", label: "শপ" },
];
/** More than this does not fit beside the search box; the rest are on the shop page. */
const MAX_CATEGORIES = 5;

function isActive(href: string, pathname: string | null) {
  if (!pathname) return false;
  if (href === "/") return pathname === "/";
  if (href === "/shop") return pathname === "/shop" || pathname === "/search";
  return pathname === href || pathname.startsWith(href + "/");
}

export function NavLinksView({ pathname }: { pathname: string | null }) {
  const { categories } = useShop();
  const links = [...MAIN, ...categories.slice(0, MAX_CATEGORIES).map((c) => ({ href: `/category/${c.slug}`, label: c.name }))];
  return (
    <nav aria-label="প্রধান মেনু" className="hidden shrink-0 items-center gap-0.5 text-[15px] font-medium lg:flex xl:gap-1">
      {links.map((l) => {
        const active = isActive(l.href, pathname);
        return (
          <Link
            key={l.href}
            href={l.href}
            aria-current={active ? "page" : undefined}
            className={cn("relative rounded-full px-2.5 py-2 whitespace-nowrap transition-colors xl:px-3", active ? "text-navy font-semibold" : "text-gray-600 hover:text-navy")}
          >
            {l.label}
            {active && (
              <motion.span
                layoutId="nav-underline"
                className="bg-gold absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full"
                transition={{ type: "spring", stiffness: 500, damping: 35 }}
              />
            )}
          </Link>
        );
      })}
    </nav>
  );
}

export function NavLinks() {
  return <NavLinksView pathname={usePathname()} />;
}
