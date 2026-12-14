"use client";

import Image from "next/image";
import Link from "next/link";
import { Headset, UserRound } from "lucide-react";
import { STORE } from "@/config/store";
import { useHydrated } from "@/lib/hooks/useHydrated";
import { useProfileStore } from "@/store/profile";

/** Who this dashboard belongs to (phase 1: the saved profile on this device). */
export function ProfileCard() {
  const hydrated = useHydrated();
  const profile = useProfileStore((s) => s.profile);
  const avatarRaw = useProfileStore((s) => s.avatar);
  const p = hydrated ? profile : null;
  const avatar = hydrated ? avatarRaw : null;
  return (
    <div className="bg-navy relative overflow-hidden rounded-xl p-4 text-white lg:p-5">
      <div className="relative flex items-center gap-3">
        <span className="bg-gold text-navy-dark relative grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-full text-lg font-bold">
          {avatar ? (
            <Image src={avatar} alt="প্রোফাইল ছবি" fill unoptimized sizes="48px" className="object-cover" />
          ) : p ? (
            p.name.charAt(0)
          ) : (
            <UserRound className="h-6 w-6" />
          )}
        </span>
        <div className="min-w-0">
          <p className="truncate font-semibold">{p ? p.name : "অতিথি ক্রেতা"}</p>
          {p ? (
            <p className="font-latin truncate text-sm text-white/80">{p.phone}</p>
          ) : (
            <Link href="/dashboard/profile" className="text-gold-light text-sm hover:underline">প্রোফাইল সেট করুন →</Link>
          )}
        </div>
      </div>
    </div>
  );
}

export function HelpCard() {
  return (
    <div className="hidden rounded-xl bg-cream p-5 ring-1 ring-gold/20 lg:block">
      <Headset className="text-gold h-6 w-6" />
      <p className="text-navy mt-2 font-semibold">সাহায্য লাগবে?</p>
      <p className="mt-1 text-sm text-gray-600">অর্ডার নিয়ে যেকোনো প্রশ্নে কল করুন</p>
      <a href={`tel:${STORE.phone}`} className="text-navy font-latin mt-2 block font-bold">{STORE.phone}</a>
      <Link href="/contact" className="text-navy hover:text-gold mt-2 inline-block text-sm font-semibold">যোগাযোগ পেজ →</Link>
    </div>
  );
}
