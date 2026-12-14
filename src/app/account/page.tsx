import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Heart, PackageSearch, ShieldCheck, Zap } from "lucide-react";
import { AuthForms } from "@/components/account/AuthForms";
import { LogoMark } from "@/components/layout/LogoMark";
import { Container } from "@/components/ui/Container";
import { STORE } from "@/config/store";

export const metadata: Metadata = { title: "অ্যাকাউন্ট — Nandonik" };

const BENEFITS = [
  { icon: PackageSearch, title: "অর্ডার ট্র্যাক করুন", text: "আপনার সব অর্ডারের অবস্থা এক জায়গায়" },
  { icon: Zap, title: "দ্রুত চেকআউট", text: "ঠিকানা সেভ থাকবে, বারবার লিখতে হবে না" },
  { icon: Heart, title: "উইশলিস্ট সব ডিভাইসে", text: "পছন্দের পণ্য যেকোনো ফোন বা কম্পিউটার থেকে দেখুন" },
  { icon: ShieldCheck, title: "নিরাপদ অ্যাকাউন্ট", text: "আপনার তথ্য সুরক্ষিত থাকে" },
];

export default function AccountPage() {
  return (
    <div className="bg-[linear-gradient(110deg,#faf6ea_0%,#faf6ea_40%,#d8e9f0_100%)]">
      <Container className="py-10 sm:py-16">
        <h1 className="sr-only">আমার অ্যাকাউন্ট</h1>
        <div className="mx-auto grid max-w-5xl items-stretch gap-6 lg:grid-cols-[1fr_1.1fr]">
          <aside className="bg-navy relative hidden overflow-hidden rounded-3xl p-10 text-white lg:flex lg:flex-col">
            <div aria-hidden className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full border border-gold/30" />
            <div aria-hidden className="pointer-events-none absolute -bottom-28 -left-16 h-72 w-72 rounded-full border border-gold/20" />
            <div className="relative flex items-center gap-3">
              <LogoMark className="text-gold h-11 w-11" />
              <span className="text-2xl font-bold">{STORE.name}</span>
            </div>
            <h2 className="relative mt-10 text-3xl leading-snug font-bold">
              অ্যাকাউন্ট খুলে <span className="text-gold">কেনাকাটা</span> আরও সহজ করুন
            </h2>
            <ul className="relative mt-8 space-y-5">
              {BENEFITS.map(({ icon: Icon, title, text }) => (
                <li key={title} className="flex gap-4">
                  <span className="text-gold grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white/10 ring-1 ring-white/15">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span>
                    <span className="block font-semibold">{title}</span>
                    <span className="text-sm text-white/70">{text}</span>
                  </span>
                </li>
              ))}
            </ul>
            <p className="relative mt-auto pt-10 text-sm text-white/60">সারা দেশে ক্যাশ অন ডেলিভারি · 7 দিনে সহজ রিটার্ন</p>
          </aside>
          <AuthForms />
        </div>
        <Link
          href="/orders"
          className="group mx-auto mt-6 flex max-w-5xl items-center gap-4 rounded-3xl bg-white p-5 ring-1 ring-navy/8 transition hover:-translate-y-0.5 hover:shadow-soft"
        >
          <span className="bg-gold-light text-navy grid h-12 w-12 shrink-0 place-items-center rounded-2xl"><PackageSearch className="h-6 w-6" /></span>
          <span className="flex-1">
            <span className="text-navy block font-bold">আমার অর্ডার</span>
            <span className="text-sm text-gray-500">লগইন ছাড়াই এই ডিভাইস থেকে করা সব অর্ডার আর তার অবস্থা দেখুন</span>
          </span>
          <ArrowRight className="text-gold h-5 w-5 transition-transform group-hover:translate-x-1" />
        </Link>
      </Container>
    </div>
  );
}
