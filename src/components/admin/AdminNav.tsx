"use client";

import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { BadgePercent, Boxes, ChartColumn, Ellipsis, ExternalLink, FolderTree, LayoutTemplate, LogOut, Mail, Newspaper, Package, ReceiptText, Settings, Shirt, Star, UserRound, X } from "lucide-react";
import { LogoMark, Wordmark } from "@/components/layout/LogoMark";
import { buttonClasses } from "@/components/ui/Button";
import { PILL } from "@/components/ui/Segmented";
import { useLogout } from "@/lib/hooks/useLogout";
import { cn } from "@/lib/utils/cn";
import { formatNumber } from "@/lib/utils/format";

const LINKS = [
  { href: "/admin", label: "ড্যাশবোর্ড", icon: ChartColumn },
  { href: "/admin/orders", label: "অর্ডার", icon: ReceiptText, count: "pending" },
  { href: "/admin/products", label: "পণ্য", icon: Package },
  { href: "/admin/inventory", label: "ইনভেন্টরি", icon: Boxes },
  { href: "/admin/offers", label: "অফার", icon: BadgePercent },
  { href: "/admin/categories", label: "ক্যাটাগরি", icon: FolderTree },
  { href: "/admin/options", label: "সাইজ ও রং", icon: Shirt },
  { href: "/admin/home", label: "হোম পেজ", icon: LayoutTemplate },
  { href: "/admin/reviews", label: "রিভিউ", icon: Star, count: "reviews" },
  { href: "/admin/messages", label: "মেসেজ", icon: Mail, count: "unread" },
  { href: "/admin/newsletter", label: "নিউজলেটার", icon: Newspaper },
  { href: "/admin/settings", label: "সেটিংস", icon: Settings },
] as const;

/** On a phone these stay in the bar; the rest open under "আরও". */
const TABS: string[] = ["/admin", "/admin/orders", "/admin/products", "/admin/messages"];

const PROFILE = { href: "/admin/profile", label: "আমার প্রোফাইল", icon: UserRound };

/** Who is signed in; null while that is loading. */
export type Me = { name: string; avatar: string | null };
type Counts = { pending: number; unread: number; reviews: number };
const isActive = (href: string, pathname: string | null) => !!pathname && (pathname === href || (href !== "/admin" && pathname.startsWith(href + "/")));

function Count({ n, className }: { n: number; className?: string }) {
  return n > 0 ? <span className={cn("bg-gold text-navy-dark grid h-5 min-w-5 place-items-center rounded-full px-1.5 text-xs font-bold", className)}>{formatNumber(n)}</span> : null;
}

function MeLink({ me, active }: { me: Me | null; active: boolean }) {
  const name = me?.name || "অ্যাডমিন";
  return (
    <Link href={PROFILE.href} aria-current={active ? "page" : undefined} className={cn("flex items-center gap-3 rounded-xl px-3 py-2 transition-colors", active ? "bg-white/12 text-white" : "hover:bg-white/6 hover:text-white")}>
      <span className="bg-gold text-navy-dark relative grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-full font-bold">
        {me?.avatar ? <Image src={me.avatar} alt="" fill unoptimized sizes="36px" className="object-cover" /> : me ? name.charAt(0) : <UserRound className="h-5 w-5" />}
      </span>
      <span className="min-w-0 flex-1"><span className="block truncate font-semibold text-white">{name}</span><span className="block text-xs text-white/60">প্রোফাইল ও পাসওয়ার্ড</span></span>
    </Link>
  );
}

export function AdminNavView({ pathname, counts, me = null }: { pathname: string | null; counts: Counts; me?: Me | null }) {
  const [more, setMore] = useState(false);
  const { logout, busy } = useLogout();
  const main = LINKS.filter((l) => TABS.includes(l.href));
  const rest = [...LINKS.filter((l) => !TABS.includes(l.href)), PROFILE];
  const inRest = rest.some((l) => isActive(l.href, pathname));

  return (
    <>
      {/* Desktop */}
      <aside className="bg-navy fixed inset-y-0 left-0 z-30 hidden w-60 flex-col text-white lg:flex print:hidden">
        <Link href="/admin" className="flex items-center gap-2.5 px-6 pt-6 pb-5">
          <LogoMark className="text-gold h-9 w-auto" />
          <Wordmark className="h-7 w-auto text-white" />
        </Link>
        <nav aria-label="অ্যাডমিন মেনু" className="flex-1 space-y-1 overflow-y-auto px-3">
          {LINKS.map((l) => {
            const active = isActive(l.href, pathname);
            return (
              <Link key={l.href} href={l.href} aria-current={active ? "page" : undefined} className={cn("relative isolate flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[15px] transition-colors duration-200", active ? "font-semibold text-white" : "text-white/75 hover:bg-white/6 hover:text-white")}>
                {active && <motion.span layoutId="admin-nav" transition={PILL} className="absolute inset-0 -z-10 rounded-xl bg-white/12" />}
                <l.icon className={cn("h-5 w-5 transition-colors", active && "text-gold")} strokeWidth={1.8} />
                <span className="flex-1">{l.label}</span>
                {"count" in l && <Count n={counts[l.count]} />}
              </Link>
            );
          })}
        </nav>
        <div className="space-y-1 border-t border-white/10 p-3 text-[15px] text-white/75">
          <MeLink me={me} active={isActive(PROFILE.href, pathname)} />
          <Link href="/" className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 hover:bg-white/6 hover:text-white"><ExternalLink className="h-5 w-5" strokeWidth={1.8} /> দোকান দেখুন</Link>
          <button type="button" onClick={logout} disabled={busy} className={buttonClasses({ variant: "danger", className: "w-full" })}><LogOut className="h-5 w-5" strokeWidth={1.8} /> লগআউট</button>
        </div>
      </aside>

      {/* Phone and tablet */}
      <AnimatePresence>{more && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <motion.button type="button" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} aria-label="বন্ধ করুন" className="absolute inset-0 bg-black/35" onClick={() => setMore(false)} />
          {/* Every item leads somewhere, so any choice closes the sheet. */}
          <motion.div initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ type: "spring", stiffness: 420, damping: 40 }} className="absolute inset-x-0 bottom-0 max-h-[85dvh] overflow-y-auto rounded-t-3xl bg-white p-3 pb-24 shadow-pop" onClick={() => setMore(false)}>
            <div className="grid grid-cols-2 gap-1 pb-3">
            {[...rest, { href: "/", label: "দোকান দেখুন", icon: ExternalLink }].map((l) => (
              <Link key={l.href} href={l.href} className={cn("flex items-center gap-3 rounded-xl px-3.5 py-3 text-[15px] transition-colors", isActive(l.href, pathname) && l.href !== "/" ? "bg-cta/8 text-cta font-semibold" : "text-ink hover:bg-surface")}><l.icon className="h-5 w-5 opacity-70" /> <span className="flex-1">{l.label}</span>{"count" in l && <Count n={counts[l.count]} />}</Link>
            ))}
            </div>
            <button type="button" onClick={logout} disabled={busy} className={buttonClasses({ variant: "danger", className: "w-full" })}><LogOut className="h-5 w-5" /> লগআউট</button>
          </motion.div>
        </div>
      )}</AnimatePresence>
      <nav aria-label="অ্যাডমিন ট্যাব" className="pb-safe fixed inset-x-0 bottom-0 z-50 border-t border-black/10 bg-white lg:hidden print:hidden">
        <div className="mx-auto flex h-16 max-w-xl">
          {main.map((l) => {
            const active = isActive(l.href, pathname);
            return (
              <Link key={l.href} href={l.href} onClick={() => setMore(false)} aria-current={active ? "page" : undefined} className={cn("relative flex flex-1 flex-col items-center justify-center gap-1 text-xs", active ? "text-cta font-semibold" : "text-muted")}>
                <span className="relative">
                  <l.icon className="h-5.5 w-5.5" strokeWidth={active ? 2.2 : 1.7} />
                  {"count" in l && <Count n={counts[l.count]} className="absolute -top-2 -right-3.5" />}
                </span>
                {l.label}
              </Link>
            );
          })}
          <button type="button" aria-expanded={more} onClick={() => setMore((v) => !v)} className={cn("flex flex-1 flex-col items-center justify-center gap-1 text-xs", inRest || more ? "text-cta font-semibold" : "text-muted")}>
            {more ? <X className="h-5.5 w-5.5" /> : <Ellipsis className="h-5.5 w-5.5" />}
            আরও
            {counts.reviews > 0 && !more && <span aria-hidden className="bg-gold absolute mb-9 ml-7 h-2 w-2 rounded-full" />}
          </button>
        </div>
      </nav>
    </>
  );
}

export function AdminNav({ me, ...counts }: Counts & { me: Me }) {
  return <AdminNavView pathname={usePathname()} counts={counts} me={me} />;
}
