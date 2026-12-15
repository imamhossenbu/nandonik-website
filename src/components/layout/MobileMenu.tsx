"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronRight, Home, Info, LayoutGrid, LogIn, LogOut, Menu, Phone, RotateCcw, ShieldCheck, X } from "lucide-react";
import { useRef } from "react";
import { createPortal } from "react-dom";
import { FacebookIcon, MessengerIcon, WhatsAppIcon } from "@/components/ui/BrandIcons";
import { socialLinks } from "@/lib/social";
import { useShop } from "@/lib/shop-data";
import { useDialogFocus } from "@/lib/hooks/useDialogFocus";
import { cn } from "@/lib/utils/cn";
import { useLogout } from "@/lib/hooks/useLogout";
import { useSessionStore } from "@/store/session";
import { useUiStore } from "@/store/ui";
import type { StoreSettings } from "@/types";
import { GUEST_LINKS, MEMBER_LINKS } from "./account-links";

const MAIN = [
  { href: "/", label: "হোম", icon: Home },
  { href: "/shop", label: "সব পণ্য", icon: LayoutGrid },
];
const HELP = [
  { href: "/contact", label: "যোগাযোগ", icon: Phone },
  { href: "/return-policy", label: "রিটার্ন পলিসি", icon: RotateCcw },
  { href: "/about", label: "আমাদের সম্পর্কে", icon: Info },
];

const isActive = (href: string, pathname: string | null) =>
  !!pathname && (href === "/" || href === "/dashboard" ? pathname === href : pathname === href || pathname.startsWith(href + "/"));

function chatLinks(settings: StoreSettings) {
  const social = socialLinks(settings, settings.phone);
  return [
  social.hasWhatsapp && { href: social.whatsapp()!, label: "WhatsApp", icon: WhatsAppIcon, cls: "bg-[#25D366]" },
  social.messenger && { href: social.messenger, label: "Messenger", icon: MessengerIcon, cls: "bg-[#0866FF]" },
  social.facebook && { href: social.facebook, label: "Facebook", icon: FacebookIcon, cls: "bg-[#1877F2]" },
].filter(Boolean) as { href: string; label: string; icon: React.ComponentType<{ className?: string }>; cls: string }[];
}

function Row({ href, label, icon: Icon, pathname, onPick }: { href: string; label: string; icon: React.ComponentType<{ className?: string }>; pathname: string | null; onPick: () => void }) {
  const active = isActive(href, pathname);
  return (
    <li>
      <Link
        href={href}
        onClick={onPick}
        aria-current={active ? "page" : undefined}
        className={cn("flex items-center gap-3 rounded-lg px-3 py-3 text-[15px] transition-colors", active ? "bg-navy/5 text-navy font-semibold" : "text-gray-700 hover:bg-navy/5")}
      >
        <Icon className={cn("h-5 w-5", active ? "text-navy" : "text-gray-500")} />
        {label}
      </Link>
    </li>
  );
}

function Panel({ onClose }: { onClose: () => void }) {
  const pathname = usePathname();
  const { categories, settings } = useShop();
  const { status, isAdmin } = useSessionStore();
  const member = status === "member";
  const { logout, busy } = useLogout();
  const account = [
    ...(member ? MEMBER_LINKS : GUEST_LINKS),
    ...(isAdmin ? [{ href: "/admin", label: "অ্যাডমিন প্যানেল", icon: ShieldCheck }] : []),
    ...(member ? [] : [{ href: "/account", label: "লগইন / রেজিস্টার", icon: LogIn }]),
  ];
  const chat = chatLinks(settings);
  const panel = useRef<HTMLElement>(null);
  useDialogFocus(true, panel, onClose);

  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      <motion.div className="bg-navy-dark/40 absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
      <motion.aside
        ref={panel}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label="মেনু"
        className="absolute top-0 left-0 flex h-full w-[86%] max-w-sm flex-col bg-white"
        initial={{ x: "-100%" }}
        animate={{ x: 0 }}
        exit={{ x: "-100%" }}
        transition={{ type: "spring", damping: 32, stiffness: 320 }}
      >
        <div className="flex items-center justify-between border-b border-navy/10 px-4 py-3">
          <span className="text-navy text-lg font-bold">মেনু</span>
          <button type="button" aria-label="মেনু বন্ধ করুন" onClick={onClose} className="text-navy grid h-10 w-10 place-items-center rounded-full hover:bg-navy/5">
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav aria-label="মোবাইল মেনু" className="flex-1 overflow-y-auto px-3 py-3">
          <ul>{MAIN.map((l) => <Row key={l.href} {...l} pathname={pathname} onPick={onClose} />)}</ul>

          <p className="mt-4 mb-1 px-3 text-xs font-semibold text-gray-500">ক্যাটাগরি</p>
          <ul>
            {categories.map((c) => {
              const href = `/category/${c.slug}`;
              const active = isActive(href, pathname);
              return (
                <li key={c.id}>
                  <Link
                    href={href}
                    onClick={onClose}
                    aria-current={active ? "page" : undefined}
                    className={cn("flex items-center gap-3 rounded-lg px-3 py-2 text-[15px] transition-colors", active ? "bg-navy/5 text-navy font-semibold" : "text-gray-700 hover:bg-navy/5")}
                  >
                    <span className="relative h-9 w-9 shrink-0 overflow-hidden rounded-md bg-gray-100">
                      <Image src={c.image} alt="" fill sizes="36px" className="object-cover" />
                    </span>
                    <span className="flex-1">{c.name}</span>
                    <ChevronRight className="h-4 w-4 text-gray-300" />
                  </Link>
                </li>
              );
            })}
          </ul>

          <p className="mt-4 mb-1 px-3 text-xs font-semibold text-gray-500">আমার অ্যাকাউন্ট</p>
          <ul>
            {account.map((l) => <Row key={l.href} {...l} pathname={pathname} onPick={onClose} />)}
            {member && (
              <li>
                <button
                  type="button"
                  disabled={busy}
                  onClick={async () => {
                    await logout();
                    onClose();
                  }}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-[15px] text-gray-700 transition-colors hover:bg-navy/5"
                >
                  <LogOut className="h-5 w-5 text-gray-500" /> লগআউট
                </button>
              </li>
            )}
          </ul>

          <p className="mt-4 mb-1 px-3 text-xs font-semibold text-gray-500">সাহায্য</p>
          <ul>{HELP.map((l) => <Row key={l.href} {...l} pathname={pathname} onPick={onClose} />)}</ul>
        </nav>

        <div className="border-t border-navy/10 px-6 py-4">
          {settings.phone && <a href={`tel:${settings.phone}`} className="text-navy flex items-center gap-3 text-sm">
            <Phone className="h-4 w-4" />
            <span>
              অর্ডার করতে কল করুন <strong className="font-latin block text-base">{settings.phone}</strong>
            </span>
          </a>}
          {chat.length > 0 && (
            <div className="mt-3 flex gap-2">
              {chat.map(({ href, label, icon: Icon, cls }) => (
                <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2.5 text-sm font-medium text-white ${cls}`}>
                  <Icon className="h-4.5 w-4.5" /> {label}
                </a>
              ))}
            </div>
          )}
        </div>
      </motion.aside>
    </div>
  );
}

/** Hamburger + slide-in menu for phones and tablets (the header link row only shows from lg up). */
export function MobileMenu() {
  const open = useUiStore((s) => s.menuOpen);
  const openMenu = useUiStore((s) => s.openMenu);
  const closeMenu = useUiStore((s) => s.closeMenu);
  return (
    <>
      <button
        type="button"
        aria-label="মেনু খুলুন"
        aria-expanded={open}
        onClick={openMenu}
        className="text-navy -ml-2 grid h-11 w-11 shrink-0 place-items-center rounded-full hover:bg-navy/5 lg:hidden"
      >
        <Menu className="h-6 w-6" />
      </button>
      {/* Portalled to <body>: the header's backdrop blur would otherwise trap a fixed drawer inside it. */}
      {typeof document !== "undefined" && createPortal(<AnimatePresence>{open && <Panel onClose={closeMenu} />}</AnimatePresence>, document.body)}
    </>
  );
}
