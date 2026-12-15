"use client";

import Link from "next/link";
import { Mail, MapPin, Phone, ShieldCheck, Truck } from "lucide-react";
import { STORE } from "@/config/store";
import { FacebookIcon, MessengerIcon, WhatsAppIcon } from "@/components/ui/BrandIcons";
import { useShop } from "@/lib/shop-data";
import { socialLinks } from "@/lib/social";
import type { StoreSettings } from "@/types";
import { Logo } from "./Logo";

function socialItems(settings: StoreSettings) {
  const links = socialLinks(settings, settings.phone);
  return [
  links.facebook && { href: links.facebook, label: "Facebook পেজ", icon: FacebookIcon },
    links.messenger && { href: links.messenger, label: "Messenger-এ মেসেজ দিন", icon: MessengerIcon },
  links.hasWhatsapp && { href: links.whatsapp()!, label: "WhatsApp-এ মেসেজ দিন", icon: WhatsAppIcon },
].filter(Boolean) as { href: string; label: string; icon: React.ComponentType<{ className?: string }> }[];
}

export function Footer() {
  const { categories, settings } = useShop();
  const social = socialItems(settings);
  return (
    <footer className="bg-navy mt-16 text-white/80">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-4">
        <div className="space-y-3 md:col-span-1">
          <Logo light />
          <p className="text-sm leading-relaxed">{STORE.tagline}। প্রিমিয়াম কোয়ালিটি ও সাশ্রয়ী মূল্যে।</p>
          <div className="flex gap-3 pt-2 text-xs">
            <span className="flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5"><Truck className="text-gold h-3.5 w-3.5" />ক্যাশ অন ডেলিভারি</span>
            <span className="flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5"><ShieldCheck className="text-gold h-3.5 w-3.5" />100% কোয়ালিটি</span>
          </div>
        </div>
        <div>
          <h3 className="mb-3 font-semibold text-white">ক্যাটাগরি</h3>
          <ul className="space-y-2 text-sm">
            {categories.map((c) => (
              <li key={c.id}><Link className="hover:text-gold" href={`/category/${c.slug}`}>{c.name}</Link></li>
            ))}
            <li><Link className="hover:text-gold" href="/shop">সব পণ্য</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="mb-3 font-semibold text-white">তথ্য</h3>
          <ul className="space-y-2 text-sm">
            <li><Link className="hover:text-gold" href="/about">আমাদের সম্পর্কে</Link></li>
            <li><Link className="hover:text-gold" href="/return-policy">রিটার্ন পলিসি</Link></li>
            <li><Link className="hover:text-gold" href="/contact">যোগাযোগ</Link></li>
            <li><Link className="hover:text-gold" href="/orders">আমার অর্ডার</Link></li>
            <li><Link className="hover:text-gold" href="/order/track">অর্ডার ট্র্যাক করুন</Link></li>
            <li><Link className="hover:text-gold" href="/account">আমার অ্যাকাউন্ট</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="mb-3 font-semibold text-white">যোগাযোগ</h3>
          <ul className="space-y-2.5 text-sm">
            {settings.phone && <li className="flex items-center gap-2"><Phone className="text-gold h-4 w-4" />{settings.phone}</li>}
            {settings.email && <li className="flex items-center gap-2"><Mail className="text-gold h-4 w-4" />{settings.email}</li>}
            {settings.address && <li className="flex items-center gap-2"><MapPin className="text-gold h-4 w-4" />{settings.address}</li>}
          </ul>
          {social.length > 0 && (
            <div className="mt-5">
              <p className="mb-2.5 text-sm font-semibold text-white">আমাদের সাথে যুক্ত থাকুন</p>
              <div className="flex gap-2.5">
                {social.map(({ href, label, icon: Icon }) => (
                  <a
                    key={label}
                    href={href}
                    aria-label={label}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="grid h-10 w-10 place-items-center rounded-full bg-white/10 text-white transition hover:bg-white hover:text-navy"
                  >
                    <Icon className="h-5 w-5" />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto max-w-7xl px-4 py-5 text-center text-xs text-white/80 sm:px-6">
          © 2026 {STORE.name}। সর্বস্বত্ব সংরক্ষিত।
        </p>
      </div>
    </footer>
  );
}
