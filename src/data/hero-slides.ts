import { PRODUCTS } from "@/data/products";
import { getDisplayPrice } from "@/lib/utils/catalog";

export type HeroMotion = "scent" | "honey" | "rain" | "wind";

/** A coded banner: copy, a two-colour palette and real product photos, animated in the browser. */
export interface HeroSlide {
  id: string;
  categoryId: string;
  href: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  cta: string;
  /** bg: the slide's background; soft: a lighter tint for cards; accent: text highlights and motion lines. */
  palette: { bg: string; soft: string; accent: string };
  /** Main photo first, then the smaller one that floats beside it. */
  images: string[];
  motion: HeroMotion;
}

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: "attar",
    categoryId: "cat-attar",
    href: "/category/attar",
    eyebrow: "আতর কালেকশন",
    title: "খাঁটি ও দীর্ঘস্থায়ী আতর",
    subtitle: "রাজকীয় সুবাসের অনন্য কালেকশন — প্রতিদিনের জন্য বাছাই করা।",
    cta: "আতর দেখুন",
    palette: { bg: "#f1ece4", soft: "#f8f5f0", accent: "#8c6a3c" },
    images: ["/products/attar-oud-arabia.jpg", "/products/attar-rose.jpg"],
    motion: "scent",
  },
  {
    id: "honey",
    categoryId: "cat-honey",
    href: "/category/honey",
    eyebrow: "মধু কালেকশন",
    title: "খাঁটি ও প্রাকৃতিক মধু",
    subtitle: "সুন্দরবনের প্রাকৃতিক ও বিশুদ্ধ মধুর সমাহার।",
    cta: "মধু দেখুন",
    palette: { bg: "#f6ecd9", soft: "#fbf6ec", accent: "#b7791f" },
    images: ["/products/honey-litchi.jpg", "/products/honey-comb.jpg"],
    motion: "honey",
  },
  {
    id: "umbrella",
    categoryId: "cat-umbrella",
    href: "/category/umbrella",
    eyebrow: "ছাতা কালেকশন",
    title: "রোদ ও বৃষ্টিতে নির্ভরযোগ্য ছাতা",
    subtitle: "মজবুত, টেকসই ও স্টাইলিশ ফোল্ডিং ডিজাইন।",
    cta: "ছাতা দেখুন",
    palette: { bg: "#e5ebf2", soft: "#f2f5f9", accent: "#3d5a80" },
    images: ["/products/umbrella-windproof.jpg", "/products/umbrella-rainbow.jpg"],
    motion: "rain",
  },
  {
    id: "mini-fan",
    categoryId: "cat-fan",
    href: "/category/mini-fan",
    eyebrow: "মিনি ফ্যান",
    title: "গরমে স্বস্তির শীতল বাতাস",
    subtitle: "হাই-স্পিড পোর্টেবল চার্জার ফ্যান — ব্যাগে নিয়ে যান যেকোনো জায়গায়।",
    cta: "ফ্যান দেখুন",
    palette: { bg: "#e3efea", soft: "#f1f7f4", accent: "#2f7a64" },
    images: ["/products/fan-handheld-pink.jpg", "/products/fan-box-mint.jpg"],
    motion: "wind",
  },
];

/** Lowest current price in a category, for the "৳X থেকে শুরু" tag. */
export function startingPrice(categoryId: string): number {
  const prices = PRODUCTS.filter((p) => p.categoryId === categoryId).map((p) => getDisplayPrice(p).price);
  return prices.length ? Math.min(...prices) : 0;
}
