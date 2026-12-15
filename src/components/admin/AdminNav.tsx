"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { BadgePercent, Boxes, ChartColumn, Ellipsis, ExternalLink, FolderTree, LogOut, Mail, Package, ReceiptText, Settings, X } from "lucide-react";
import { LogoMark, Wordmark } from "@/components/layout/LogoMark";
import { useLogout } from "@/lib/hooks/useLogout";
import { cn } from "@/lib/utils/cn";
import { formatNumber } from "@/lib/utils/format";

const LINKS = [
  { href: "/admin", label: "ড্যাশবোর্ড", icon: ChartColumn },
  { href: "/admin/orders", label: "অর্ডার", icon: ReceiptText, count: "pending" },
  { href: "/admin/products", label: "পণ্য", icon: Package },
  { href: "/admin/inventory", label: "ইনভেন্টরি", icon: Boxes },
  { href: "/admin/offers", label: "অফার", icon: BadgePercent },
  { href: "/admin/messages", label: "মেসেজ", icon: Mail, count: "unread" },
  { href: "/admin/categories", label: "ক্যাটাগরি", icon: FolderTree },
  { href: "/admin/settings", label: "সেটিংস", icon: Settings },
] as const;

/** On a phone these stay in the bar; the rest open under "আরও". */
const TABS: string[] = ["/admin", "/admin/orders", "/admin/products", "/admin/messages"];

type Counts = { pending: number; unread: number };
const isActive = (href: string, pathname: string | null) => !!pathname && (pathname === href || (href !== "/admin" && pathname.startsWith(href + "/")));

function Count({ n, className }: { n: number; className?: string }) {
  return n > 0 ? <span className={cn("bg-gold text-navy-dark grid h-5 min-w-5 place-items-center rounded-full px-1.5 text-xs font-bold", className)}>{formatNumber(n)}</span> : null;
}

export function AdminNavView({ pathname, counts }: { pathname: string | null; counts: Counts }) {
  const [more, setMore] = useState(false);
  const { logout, busy } = useLogout();
  const main = LINKS.filter((l) => TABS.includes(l.href));
  const rest = LINKS.filter((l) => !TABS.includes(l.href));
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
              <Link key={l.href} href={l.href} aria-current={active ? "page" : undefined} className={cn("flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[15px] transition-colors", active ? "bg-white/12 font-semibold text-white" : "text-white/75 hover:bg-white/6 hover:text-white")}>
                <l.icon className={cn("h-5 w-5", active && "text-gold")} strokeWidth={1.8} />
                <span className="flex-1">{l.label}</span>
                {"count" in l && <Count n={counts[l.count]} />}
              </Link>
            );
          })}
        </nav>
        <div className="space-y-1 border-t border-white/10 p-3 text-[15px] text-white/75">
          <Link href="/" className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 hover:bg-white/6 hover:text-white"><ExternalLink className="h-5 w-5" strokeWidth={1.8} /> দোকান দেখুন</Link>
          <button type="button" onClick={logout} disabled={busy} className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 hover:bg-white/6 hover:text-white"><LogOut className="h-5 w-5" strokeWidth={1.8} /> লগআউট</button>
        </div>
      </aside>

      {/* Phone and tablet */}
      {more && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button type="button" aria-label="বন্ধ করুন" className="absolute inset-0 bg-black/30" onClick={() => setMore(false)} />
          {/* Every item leads somewhere, so any choice closes the sheet. */}
          <div className="pb-safe absolute inset-x-0 bottom-0 rounded-t-2xl bg-white p-3 pb-20 shadow-pop" onClick={() => setMore(false)}>
            {[...rest, { href: "/", label: "দোকান দেখুন", icon: ExternalLink }].map((l) => (
              <Link key={l.href} href={l.href} className="text-ink flex items-center gap-3 rounded-xl px-4 py-3.5 hover:bg-surface"><l.icon className="text-muted h-5 w-5" /> {l.label}</Link>
            ))}
            <button type="button" onClick={logout} disabled={busy} className="text-ink flex w-full items-center gap-3 rounded-xl px-4 py-3.5 hover:bg-surface"><LogOut className="text-muted h-5 w-5" /> লগআউট</button>
          </div>
        </div>
      )}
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
          </button>
        </div>
      </nav>
    </>
  );
}

export function AdminNav(counts: Counts) {
  return <AdminNavView pathname={usePathname()} counts={counts} />;
}
