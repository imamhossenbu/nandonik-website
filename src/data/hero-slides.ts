import { PRODUCTS } from "@/data/products";
import { getDisplayPrice } from "@/lib/utils/catalog";

export type HeroMotion = "dust" | "honey" | "rain" | "wind";

/** A coded banner: copy, a two-colour palette and real product photos, animated in the browser. */
export interface HeroSlide {
  id: string;
  categoryId: string;
  href: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  cta: string;
  /** Giant outlined word behind the product (decorative). */
  word: string;
  /** bg: the dark stage; soft: the glow behind the product; accent: highlights and particles. */
  palette: { bg: string; soft: string; accent: string };
  /** Four photos: the first also fills the blurred background; all four fly in as a collage. */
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
    word: "ATTAR",
    palette: { bg: "#15110c", soft: "#6b4a1f", accent: "#d9b26f" },
    images: ["/products/attar-oud-arabia.jpg", "/products/attar-rose.jpg", "/products/attar-mishk-amber.jpg", "/products/attar-white-musk.jpg"],
    motion: "dust",
  },
  {
    id: "honey",
    categoryId: "cat-honey",
    href: "/category/honey",
    eyebrow: "মধু কালেকশন",
    title: "খাঁটি ও প্রাকৃতিক মধু",
    subtitle: "সুন্দরবনের প্রাকৃতিক ও বিশুদ্ধ মধুর সমাহার।",
    cta: "মধু দেখুন",
    word: "HONEY",
    palette: { bg: "#1a1206", soft: "#8a5a12", accent: "#f0b443" },
    images: ["/products/honey-litchi.jpg", "/products/honey-comb.jpg", "/products/honey-khalisha.jpg", "/products/honey-mustard.jpg"],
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
    word: "UMBRELLA",
    palette: { bg: "#0d1520", soft: "#2c4a6e", accent: "#9cc3e6" },
    images: ["/products/umbrella-windproof.jpg", "/products/umbrella-rainbow.jpg", "/products/umbrella-auto-teal.jpg", "/products/umbrella-white.jpg"],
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
    word: "MINI FAN",
    palette: { bg: "#0c1a16", soft: "#1f6b55", accent: "#8fe0c4" },
    images: ["/products/fan-handheld-pink.jpg", "/products/fan-box-mint.jpg", "/products/fan-desk-metal.jpg", "/products/fan-handheld-white.jpg"],
    motion: "wind",
  },
];

/** Lowest current price in a category, for the "৳X থেকে শুরু" tag. */
export function startingPrice(categoryId: string): number {
  const prices = PRODUCTS.filter((p) => p.categoryId === categoryId).map((p) => getDisplayPrice(p).price);
  return prices.length ? Math.min(...prices) : 0;
}
