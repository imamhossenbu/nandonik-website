"use client";

import { AnimatePresence, motion } from "framer-motion";
import { MessageCircle, Phone, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { MessengerIcon, WhatsAppIcon } from "@/components/ui/BrandIcons";
import { socialLinks } from "@/lib/social";
import { useShop } from "@/lib/shop-data";
import { cn } from "@/lib/utils/cn";

interface Links {
  whatsapp: string | null;
  messenger: string | null;
  call: string | null;
}

/** Pages where a floating button would cover the order buttons. */
const HIDDEN = ["/checkout", "/cart", "/order/success"];

export function FloatingChatView({ pathname, links }: { pathname: string | null; links: Links }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);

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

  const items = [
    links.whatsapp && { href: links.whatsapp, label: "WhatsApp", sub: "মেসেজ, ছবি বা ভয়েস পাঠান", icon: WhatsAppIcon, color: "bg-[#25D366]", external: true },
    links.messenger && { href: links.messenger, label: "Messenger", sub: "ফেসবুক পেজে মেসেজ দিন", icon: MessengerIcon, color: "bg-[#0866FF]", external: true },
    links.call && { href: links.call, label: "কল করুন", sub: "সরাসরি ফোনে কথা বলুন", icon: Phone, color: "bg-ink", external: false },
  ].filter(Boolean) as { href: string; label: string; sub: string; icon: React.ComponentType<{ className?: string }>; color: string; external: boolean }[];

  if (items.length === 0 || (pathname && HIDDEN.some((p) => pathname.startsWith(p)))) return null;
  const onProduct = pathname?.startsWith("/product/");

  return (
    <div
      ref={root}
      data-testid="floating-chat"
      className={cn("fixed right-4 bottom-24 z-40 flex-col items-end gap-3 lg:right-6 lg:bottom-6", onProduct ? "hidden md:flex" : "flex")}
    >
      <AnimatePresence>
        {open && (
          <motion.ul
            initial={{ opacity: 0, y: 10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ duration: 0.18 }}
            className="w-64 origin-bottom-right space-y-1 rounded-2xl bg-white p-2 shadow-pop ring-1 ring-black/5"
          >
            <li className="text-ink px-3 pt-2 pb-1 text-sm font-semibold">কীভাবে কথা বলতে চান?</li>
            {items.map(({ href, label, sub, icon: Icon, color, external }) => (
              <li key={label}>
                <a
                  href={href}
                  {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="hover:bg-surface flex items-center gap-3 rounded-xl px-3 py-2.5"
                >
                  <span className={cn("grid h-10 w-10 shrink-0 place-items-center rounded-full text-white", color)}>
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="min-w-0">
                    <span className="text-ink block text-[15px] font-semibold">{label}</span>
                    <span className="text-muted block text-xs">{sub}</span>
                  </span>
                </a>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
      <button
        type="button"
        aria-label={open ? "চ্যাট বন্ধ করুন" : "আমাদের সাথে চ্যাট করুন"}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="bg-ink grid h-14 w-14 place-items-center rounded-full text-white shadow-pop transition hover:scale-105 hover:bg-black"
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span key={open ? "x" : "chat"} initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.15 }}>
            {open ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
          </motion.span>
        </AnimatePresence>
      </button>
    </div>
  );
}

function useLinks(): Links {
  const { settings } = useShop();
  const s = socialLinks(settings, settings.phone);
  return { whatsapp: s.whatsapp("আসসালামু আলাইকুম, নান্দনিক থেকে একটা বিষয়ে জানতে চাই।"), messenger: s.messenger, call: s.call };
}

export function FloatingChat() {
  return <FloatingChatView pathname={usePathname()} links={useLinks()} />;
}

export function FloatingChatFallback() {
  return <FloatingChatView pathname={null} links={useLinks()} />;
}
