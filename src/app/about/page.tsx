import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  HandCoins,
  HeartHandshake,
  PackageCheck,
  RotateCcw,
  Truck,
} from "lucide-react";
import { PageHero } from "@/components/info/PageHero";
import { ButtonLink } from "@/components/ui/Button";
import { RevealStack } from "@/components/ui/RevealStack";
import { Container } from "@/components/ui/Container";
import { STORE } from "@/config/store";
import { CATEGORIES } from "@/data/categories";

export const metadata: Metadata = { title: "আমাদের সম্পর্কে — Nandonik" };

const STATS = [
  { value: "64", label: "জেলায় ডেলিভারি" },
  { value: `${CATEGORIES.length}`, label: "পণ্যের ক্যাটাগরি" },
  { value: "7 দিন", label: "সহজ রিটার্ন" },
  { value: "100%", label: "ক্যাশ অন ডেলিভারি" },
];

const VALUES = [
  {
    icon: BadgeCheck,
    title: "যাচাই করা পণ্য",
    text: "প্রতিটি পণ্য পাঠানোর আগে হাতে দেখে মান যাচাই করা হয় — ভাঙা বা ত্রুটিপূর্ণ কিছু যাতে আপনার কাছে না যায়।",
  },
  {
    icon: HandCoins,
    title: "ন্যায্য দাম",
    text: "মাঝখানের বাড়তি খরচ কমিয়ে সরাসরি উৎস থেকে সংগ্রহ করি, তাই প্রিমিয়াম মানের পণ্য পান সাশ্রয়ী দামে।",
  },
  {
    icon: Truck,
    title: "নির্ভরযোগ্য ডেলিভারি",
    text: "ঢাকায় 1–2 দিনে, সারা দেশে 2–4 দিনে পৌঁছে যায়। পণ্য হাতে পেয়ে, দেখে তারপর টাকা দিন।",
  },
  {
    icon: HeartHandshake,
    title: "সত্যিকারের সাপোর্ট",
    text: "অর্ডারের আগে বা পরে যেকোনো প্রশ্নে ফোন বা মেসেজে আমাদের পাবেন — সমস্যা হলে সমাধান আমাদের দায়িত্ব।",
  },
];

const SOURCING: Record<string, string> = {
  attar:
    "অ্যালকোহলমুক্ত, দীর্ঘস্থায়ী আতর — নির্ভরযোগ্য সরবরাহকারীর কাছ থেকে সিলড বোতলে।",
  honey:
    "চাষি ও মৌয়ালদের কাছ থেকে সংগ্রহ করা মধু — কোনো চিনি বা প্রিজারভেটিভ ছাড়া।",
  umbrella: "মজবুত রিব ও পানি-নিরোধক কাপড়ের ছাতা — রোদ আর বৃষ্টি দুটোর জন্যই।",
  "mini-fan":
    "রিচার্জেবল, নিঃশব্দ মিনি ফ্যান — চার্জ ও বাতাস পরীক্ষা করে তবেই পাঠানো হয়।",
};

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="OUR STORY"
        title="আমাদের সম্পর্কে"
        intro={`${STORE.name} — ${STORE.tagline}। প্রতিদিনের দরকারি পণ্য বিশ্বাসযোগ্য মানে, ন্যায্য দামে আপনার দোরগোড়ায় পৌঁছে দেওয়াই আমাদের কাজ।`}
      />

      <Container className="py-14 sm:py-20">
        <RevealStack className="space-y-20">
          <section className="grid items-center gap-10 lg:grid-cols-2">
            <div className="space-y-4 leading-relaxed text-gray-700">
              <p className="text-gold text-sm font-semibold tracking-wide">
                কেন {STORE.name}?
              </p>
              <h2 className="text-navy text-3xl font-bold">আমাদের গল্প</h2>
              <p>
                অনলাইনে কেনাকাটায় সবচেয়ে বড় দুশ্চিন্তা — ছবিতে যা দেখলাম, হাতে কি
                সেটাই পাব? এই প্রশ্ন থেকেই {STORE.name} এর শুরু। আমরা অল্প কিছু পণ্য
                বেছে নিয়েছি, কিন্তু প্রতিটির মান নিয়ে কোনো আপস করি না।
              </p>
              <p>
                আতর, মধু, ছাতা আর রিচার্জেবল মিনি ফ্যান — প্রতিদিনের এই প্রয়োজনীয়
                জিনিসগুলো আমরা নিজেরা যাচাই করি, যত্ন করে প্যাক করি, আর সারা দেশে
                ক্যাশ অন ডেলিভারিতে পাঠাই। পণ্য হাতে পেয়ে, দেখে তবেই টাকা দেবেন।
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {CATEGORIES.map((c, i) => (
                <div
                  key={c.id}
                  className={`relative aspect-[4/5] overflow-hidden rounded-3xl ring-1 ring-navy/8 ${i % 2 ? "mt-8" : ""}`}
                >
                  <Image
                    src={c.image}
                    alt={c.name}
                    fill
                    sizes="(min-width: 1024px) 25vw, 50vw"
                    className="object-cover"
                  />
                  <span className="absolute bottom-3 left-3 rounded-full bg-white/90 px-3 py-1 text-sm font-semibold text-navy backdrop-blur">
                    {c.name}
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-navy relative overflow-hidden rounded-3xl px-6 py-10 sm:px-12">
            <div
              aria-hidden
              className="pointer-events-none absolute -top-20 -right-20 h-64 w-64 rounded-full border border-gold/30"
            />
            <dl className="relative grid grid-cols-2 gap-8 text-center lg:grid-cols-4">
              {STATS.map((s) => (
                <div key={s.label}>
                  <dt className="sr-only">{s.label}</dt>
                  <dd className="text-gold text-4xl font-bold sm:text-5xl">
                    {s.value}
                  </dd>
                  <dd className="mt-2 text-sm text-white/80">{s.label}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section>
            <div className="mb-8 text-center">
              <h2 className="text-navy text-3xl font-bold">আমাদের মূল্যবোধ</h2>
              <p className="mt-2 text-gray-600">
                যে চারটি বিষয়ে আমরা কখনো ছাড় দিই না
              </p>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {VALUES.map(({ icon: Icon, title, text }) => (
                <div
                  key={title}
                  className="rounded-3xl bg-white p-6 ring-1 ring-navy/8 transition hover:-translate-y-1 hover:shadow-soft"
                >
                  <span className="bg-brand-gradient text-navy mb-4 grid h-12 w-12 place-items-center rounded-2xl ring-1 ring-gold/30">
                    <Icon className="h-6 w-6" />
                  </span>
                  <h3 className="text-navy mb-2 text-lg font-semibold">
                    {title}
                  </h3>
                  <p className="text-sm leading-relaxed text-gray-600">
                    {text}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section>
            <div className="mb-8 text-center">
              <h2 className="text-navy text-3xl font-bold">
                আমরা যা বিক্রি করি
              </h2>
              <p className="mt-2 text-gray-600">
                প্রতিটি ক্যাটাগরিতে মান যাচাইয়ের আলাদা নিয়ম
              </p>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              {CATEGORIES.map((c) => (
                <Link
                  key={c.id}
                  href={`/category/${c.slug}`}
                  className="group flex items-center gap-5 rounded-3xl bg-white p-4 ring-1 ring-navy/8 transition hover:ring-gold/40"
                >
                  <span className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl">
                    <Image
                      src={c.image}
                      alt=""
                      fill
                      sizes="96px"
                      className="object-cover transition duration-500 group-hover:scale-110"
                    />
                  </span>
                  <span>
                    <span className="text-navy flex items-center gap-1.5 text-lg font-semibold">
                      {c.name}{" "}
                      <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                    </span>
                    <span className="mt-1 block text-sm text-gray-600">
                      {SOURCING[c.slug]}
                    </span>
                  </span>
                </Link>
              ))}
            </div>
          </section>

          <section className="bg-brand-gradient flex flex-col items-center gap-5 rounded-3xl px-6 py-12 text-center ring-1 ring-gold/20">
            <div className="flex gap-3 text-navy">
              <PackageCheck className="h-7 w-7" />
              <RotateCcw className="h-7 w-7" />
            </div>
            <h2 className="text-navy text-2xl font-bold sm:text-3xl">
              আজই কেনাকাটা শুরু করুন
            </h2>
            <p className="max-w-xl text-gray-600">
              পণ্য হাতে পেয়ে টাকা দিন। পছন্দ না হলে 7 দিনের মধ্যে সহজ রিটার্ন।
            </p>
            <ButtonLink href="/shop" variant="cta" size="lg">
              শপিং শুরু করুন <ArrowRight className="h-5 w-5" />
            </ButtonLink>
          </section>
        </RevealStack>
      </Container>
    </>
  );
}
