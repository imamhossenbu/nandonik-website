import type { Metadata } from "next";
import Link from "next/link";
import {
  Banknote,
  CalendarClock,
  Camera,
  CheckCircle2,
  MessageCircle,
  PackageOpen,
  RefreshCcw,
  ShieldCheck,
  Truck,
  XCircle,
} from "lucide-react";
import { Faq } from "@/components/info/Faq";
import { PageHero } from "@/components/info/PageHero";
import { RevealStack } from "@/components/ui/RevealStack";
import { Container } from "@/components/ui/Container";
import { getSettings } from "@/lib/api/catalog";

export const metadata: Metadata = { title: "রিটার্ন পলিসি — নান্দনিক" };

const HIGHLIGHTS = [
  {
    icon: CalendarClock,
    title: "7 দিনের মধ্যে",
    text: "পণ্য হাতে পাওয়ার 7 দিনের মধ্যে রিটার্নের অনুরোধ করুন",
  },
  {
    icon: RefreshCcw,
    title: "রিপ্লেস বা রিফান্ড",
    text: "ত্রুটিপূর্ণ বা ভুল পণ্যে বিনা খরচে বদলে দেওয়া বা টাকা ফেরত",
  },
  {
    icon: Banknote,
    title: "3–5 কার্যদিবসে রিফান্ড",
    text: "পণ্য ফেরত পাওয়ার পর বিকাশ, নগদ বা ব্যাংকে",
  },
];

const steps = (phone: string) => [
  {
    icon: MessageCircle,
    title: "আমাদের জানান",
    text: `ফোন${phone && ` (${phone})`} বা যোগাযোগ পেজ থেকে অর্ডার নম্বর সহ সমস্যাটি জানান।`,
  },
  {
    icon: Camera,
    title: "ছবি বা ভিডিও দিন",
    text: "পণ্যের সমস্যার স্পষ্ট ছবি বা ছোট ভিডিও পাঠান — যাচাই দ্রুত হবে।",
  },
  {
    icon: Truck,
    title: "পণ্য ফেরত দিন",
    text: "আমাদের নির্দেশনা অনুযায়ী মূল প্যাকেট সহ পণ্যটি কুরিয়ারে পাঠান বা পিকআপ দিন।",
  },
  {
    icon: ShieldCheck,
    title: "রিপ্লেস / রিফান্ড",
    text: "পণ্য যাচাইয়ের পর নতুন পণ্য পাঠানো হবে অথবা টাকা ফেরত দেওয়া হবে।",
  },
];

const YES = [
  "পণ্য ভাঙা, ফাটা বা ত্রুটিপূর্ণ অবস্থায় পৌঁছালে",
  "অর্ডারের চেয়ে ভিন্ন পণ্য, সাইজ বা রং এলে",
  "ফ্যান চার্জ না নিলে বা চালু না হলে (ডেলিভারির 7 দিনের মধ্যে)",
  "প্যাকেটে পরিমাণ কম থাকলে",
];
const NO = [
  "আতর বা মধুর সিল খোলা বা ব্যবহার করা হলে (মানগত ত্রুটি ছাড়া)",
  "ক্রেতার ভুল ব্যবহারে পণ্য নষ্ট হলে",
  "মূল প্যাকেট, ট্যাগ বা অ্যাক্সেসরিজ ছাড়া ফেরত দিলে",
  "পণ্য হাতে পাওয়ার 7 দিন পার হয়ে গেলে",
];

const CATEGORY_NOTES = [
  {
    name: "আতর",
    text: "সিল অক্ষত থাকলে রিটার্ন করা যাবে। সুগন্ধ ব্যক্তিগত পছন্দের বিষয়, তাই খোলা বোতল ফেরত নেওয়া যায় না।",
  },
  {
    name: "মধু",
    text: "স্বাস্থ্যগত কারণে খোলা বয়াম ফেরত নেওয়া হয় না। মানে সন্দেহ থাকলে না খুলেই আমাদের জানান।",
  },
  {
    name: "ছাতা",
    text: "রিব বা হাতল ভাঙা, খোলা-বন্ধে সমস্যা থাকলে রিপ্লেস করা হবে।",
  },
  {
    name: "মিনি ফ্যান",
    text: "চার্জিং বা মোটরের সমস্যা ডেলিভারির 7 দিনের মধ্যে জানালে রিপ্লেস করা হবে।",
  },
];

const FAQ = [
  {
    q: "ডেলিভারির সময় পণ্য দেখে নিতে পারব?",
    a: "হ্যাঁ। ডেলিভারিম্যানের সামনে প্যাকেট খুলে পণ্য দেখে নিন। সমস্যা থাকলে তখনই পণ্য ফেরত দিন — কোনো টাকা দিতে হবে না।",
  },
  {
    q: "রিটার্নের ডেলিভারি চার্জ কে দেবে?",
    a: "পণ্য ত্রুটিপূর্ণ বা ভুল হলে ফেরতের সব খরচ আমাদের। অন্য কারণে ফেরত দিলে ডেলিভারি চার্জ ক্রেতাকে বহন করতে হতে পারে।",
  },
  {
    q: "রিফান্ড কীভাবে পাব?",
    a: "ফেরত পণ্য যাচাইয়ের পর 3–5 কার্যদিবসের মধ্যে আপনার বিকাশ, নগদ বা ব্যাংক অ্যাকাউন্টে টাকা পাঠানো হয়।",
  },
  {
    q: "রিপ্লেস না রিফান্ড — কোনটা পাব?",
    a: "স্টকে থাকলে প্রথমে একই পণ্য বদলে দেওয়ার চেষ্টা করি। আপনি চাইলে রিফান্ডও নিতে পারেন।",
  },
];

export default async function ReturnPolicyPage() {
  const { phone } = await getSettings();
  return (
    <>
      <PageHero
        eyebrow="EASY RETURNS"
        title="রিটার্ন পলিসি"
        intro="পণ্যে সমস্যা? চিন্তা নেই। সহজ কয়েকটি ধাপে বদলে নিন বা টাকা ফেরত পান।"
      />

      <Container className="py-14 sm:py-16">
        <RevealStack className="space-y-16">
          <section className="grid gap-5 sm:grid-cols-3">
            {HIGHLIGHTS.map(({ icon: Icon, title, text }) => (
              <div
                key={title}
                className="flex gap-4 rounded-2xl bg-white p-6 ring-1 ring-navy/8"
              >
                <span className="bg-navy text-gold grid h-12 w-12 shrink-0 place-items-center rounded-xl">
                  <Icon className="h-6 w-6" />
                </span>
                <div>
                  <h2 className="text-navy font-bold">{title}</h2>
                  <p className="mt-1 text-sm text-gray-600">{text}</p>
                </div>
              </div>
            ))}
          </section>

          <section>
            <h2 className="text-navy mb-8 text-2xl font-bold">
              কীভাবে রিটার্ন করবেন
            </h2>
            <ol
              aria-label="রিটার্নের ধাপ"
              className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4"
            >
              {steps(phone).map(({ icon: Icon, title, text }, i) => (
                <li
                  key={title}
                  className="relative rounded-2xl bg-white p-6 ring-1 ring-navy/8"
                >
                  <span className="bg-cta-gradient text-white absolute -top-3 right-5 grid h-8 w-8 place-items-center rounded-full text-sm font-bold shadow">
                    {i + 1}
                  </span>
                  <Icon className="text-gold mb-3 h-7 w-7" />
                  <h3 className="text-navy mb-1.5 font-semibold">{title}</h3>
                  <p className="text-sm leading-relaxed text-gray-600">
                    {text}
                  </p>
                </li>
              ))}
            </ol>
          </section>

          <section className="grid gap-5 lg:grid-cols-2">
            <div className="rounded-2xl bg-emerald-50/70 p-6 ring-1 ring-emerald-200 sm:p-8">
              <h2 className="mb-4 text-xl font-bold text-emerald-800">
                রিটার্ন করা যাবে
              </h2>
              <ul className="space-y-3">
                {YES.map((t) => (
                  <li key={t} className="flex gap-3 text-gray-700">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                    {t}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl bg-rose-50/70 p-6 ring-1 ring-rose-200 sm:p-8">
              <h2 className="mb-4 text-xl font-bold text-rose-800">
                রিটার্ন করা যাবে না
              </h2>
              <ul className="space-y-3">
                {NO.map((t) => (
                  <li key={t} className="flex gap-3 text-gray-700">
                    <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-500" />
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section>
            <h2 className="text-navy mb-5 text-2xl font-bold">
              ক্যাটাগরি অনুযায়ী নিয়ম
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {CATEGORY_NOTES.map((c) => (
                <div
                  key={c.name}
                  className="flex gap-4 rounded-xl bg-cream/70 p-5 ring-1 ring-gold/20"
                >
                  <PackageOpen className="text-gold h-6 w-6 shrink-0" />
                  <div>
                    <h3 className="text-navy font-semibold">{c.name}</h3>
                    <p className="mt-1 text-sm text-gray-600">{c.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-navy grid gap-6 rounded-2xl p-6 text-white sm:p-10 lg:grid-cols-[1fr_auto] lg:items-center">
            <div>
              <h2 className="text-2xl font-bold">রিফান্ড</h2>
              <p className="mt-2 max-w-2xl text-white/80">
                ফেরত পণ্য আমাদের কাছে পৌঁছানোর পর যাচাই করে 3–5 কার্যদিবসের মধ্যে
                বিকাশ, নগদ বা ব্যাংক অ্যাকাউন্টে পুরো টাকা ফেরত দেওয়া হয়। ত্রুটিপূর্ণ
                পণ্যের ক্ষেত্রে ডেলিভারি চার্জও ফেরত দেওয়া হয়।
              </p>
            </div>
            <Link
              href="/contact"
              className="bg-cta-gradient text-white inline-flex items-center justify-center rounded-full px-7 py-3 font-semibold shadow-lg"
            >
              রিটার্নের অনুরোধ করুন
            </Link>
          </section>

          <Faq items={FAQ} />
        </RevealStack>
      </Container>
    </>
  );
}
