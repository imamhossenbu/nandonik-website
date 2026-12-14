import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BadgeCheck, Check, Dot, Heart, PackageSearch, ShieldCheck, UserRound, Zap } from "lucide-react";
import { AuthForms } from "@/components/account/AuthForms";
import { LogoMark, Wordmark } from "@/components/layout/LogoMark";
import { Container } from "@/components/ui/Container";

export const metadata: Metadata = { title: "অ্যাকাউন্ট — নান্দনিক" };

const BENEFITS = [
  { icon: PackageSearch, title: "সব অর্ডার এক জায়গায়", text: "যেকোনো ফোন বা কম্পিউটার থেকে অর্ডার আর স্ট্যাটাস দেখুন" },
  { icon: Zap, title: "এক ক্লিকে চেকআউট", text: "বাসা, অফিস — সেভ করা ঠিকানা থেকে বেছে নিন" },
  { icon: Heart, title: "উইশলিস্ট সব ডিভাইসে", text: "পছন্দের পণ্য হারাবে না" },
  { icon: ShieldCheck, title: "নিরাপদ অ্যাকাউন্ট", text: "আপনার তথ্য সুরক্ষিত থাকে" },
];

const GUEST = [
  "অ্যাকাউন্ট ছাড়াই অর্ডার করা যায় — শুধু নাম, মোবাইল আর ঠিকানা",
  "অর্ডার, ঠিকানা আর উইশলিস্ট শুধু এই ডিভাইসেই সেভ থাকে",
  "অন্য ডিভাইস থেকে অর্ডার নম্বর আর মোবাইল নম্বর দিয়ে ট্র্যাক করতে হয়",
  "ব্রাউজারের ডেটা মুছলে বা ফোন বদলালে আগের তথ্য হারিয়ে যায়",
];

const MEMBER = [
  "যেকোনো ডিভাইস থেকে লগইন করে সব অর্ডারের হিস্ট্রি দেখুন",
  "একাধিক ঠিকানা সব জায়গায় সেভ — চেকআউটে আপনা-আপনি বসে",
  "উইশলিস্ট আর কার্ট সব ডিভাইসে একই থাকে",
  "একই মোবাইল নম্বরে আগে করা গেস্ট অর্ডারগুলোও অ্যাকাউন্টে চলে আসবে",
  "অর্ডারের আপডেট আর বিশেষ অফার সবার আগে পান",
];

export default function AccountPage() {
  return (
    <div className="bg-surface">
      <Container className="py-10 sm:py-16">
        <h1 className="sr-only">আমার অ্যাকাউন্ট</h1>
        <div className="mx-auto grid max-w-5xl items-stretch gap-6 lg:grid-cols-[1fr_1.1fr]">
          <aside className="bg-navy relative hidden overflow-hidden rounded-2xl p-10 text-white lg:flex lg:flex-col">
            <div className="relative flex items-center gap-3">
              <LogoMark className="text-gold h-12 w-auto" />
              <Wordmark className="h-9 w-auto text-white" />
            </div>
            <h2 className="relative mt-10 text-3xl leading-snug font-bold">
              অ্যাকাউন্ট খুলে <span className="text-gold">কেনাকাটা</span> আরও সহজ করুন
            </h2>
            <ul className="relative mt-8 space-y-5">
              {BENEFITS.map(({ icon: Icon, title, text }) => (
                <li key={title} className="flex gap-4">
                  <span className="text-gold grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white/10 ring-1 ring-white/15">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span>
                    <span className="block font-semibold">{title}</span>
                    <span className="text-sm text-white/80">{text}</span>
                  </span>
                </li>
              ))}
            </ul>
            <p className="relative mt-auto pt-10 text-sm text-white/80">সারা দেশে ক্যাশ অন ডেলিভারি · 7 দিনে সহজ রিটার্ন</p>
          </aside>
          <AuthForms />
        </div>
        <section data-testid="guest-vs-account" className="mx-auto mt-6 grid max-w-5xl gap-4 md:grid-cols-2">
          <div className="rounded-2xl bg-white p-6 ring-1 ring-black/5">
            <h2 className="text-ink flex items-center gap-2 text-lg font-semibold">
              <UserRound className="h-5 w-5" /> গেস্ট হিসেবে অর্ডার
            </h2>
            <ul className="text-muted mt-4 space-y-2.5 text-[15px]">
              {GUEST.map((t) => (
                <li key={t} className="flex gap-2.5"><Dot className="mt-1 h-4 w-4 shrink-0" />{t}</li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl bg-white p-6 ring-2 ring-cta">
            <h2 className="text-ink flex items-center gap-2 text-lg font-semibold">
              <BadgeCheck className="text-cta h-5 w-5" /> অ্যাকাউন্ট থাকলে
            </h2>
            <ul className="text-ink mt-4 space-y-2.5 text-[15px]">
              {MEMBER.map((t) => (
                <li key={t} className="flex gap-2.5"><Check className="mt-1 h-4 w-4 shrink-0 text-emerald-600" strokeWidth={3} />{t}</li>
              ))}
            </ul>
          </div>
        </section>
        <Link
          href="/dashboard"
          className="group mx-auto mt-6 flex max-w-5xl items-center gap-4 rounded-2xl bg-white p-5 ring-1 ring-navy/8 transition hover:-translate-y-0.5 hover:shadow-soft"
        >
          <span className="bg-gold-light text-navy grid h-12 w-12 shrink-0 place-items-center rounded-xl"><PackageSearch className="h-6 w-6" /></span>
          <span className="flex-1">
            <span className="text-navy block font-bold">আমার ড্যাশবোর্ড</span>
            <span className="text-sm text-gray-600">লগইন ছাড়াই অর্ডার, খরচ, ঠিকানা আর উইশলিস্ট — সব এক জায়গায় দেখুন</span>
          </span>
          <ArrowRight className="text-gold h-5 w-5 transition-transform group-hover:translate-x-1" />
        </Link>
      </Container>
    </div>
  );
}
