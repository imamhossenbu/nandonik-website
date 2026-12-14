/** Which illustrated product scene the slide shows (drawn in code, see HeroVisual). */
export type HeroScene = "essentials" | "attar" | "summer";

export interface HeroSlide {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  highlight: string;
  discount: { prefix: string; value: string; suffix: string; note: string };
  ctaLabel: string;
  ctaSub: string;
  ctaHref: string;
  scene: HeroScene;
  bgFrom: string;
  bgTo: string;
}

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: "mega-store",
    badge: "MEGA STORE • DAILY ESSENTIALS",
    title: "সব দরকারি পণ্য এক ঠিকানায়!",
    subtitle: "আতর • ছাতা • রিচার্জেবল মিনি ফ্যান",
    highlight: "প্রিমিয়াম কোয়ালিটি ও সাশ্রয়ী মূল্যে!",
    discount: { prefix: "UP TO", value: "50%", suffix: "OFF", note: "বিশেষ ছাড়!" },
    ctaLabel: "SHOP NOW",
    ctaSub: "এখনই কিনুন",
    ctaHref: "/shop",
    scene: "essentials",
    bgFrom: "#bfe0f0",
    bgTo: "#f8eedf",
  },
  {
    id: "attar",
    badge: "PREMIUM ATTAR COLLECTION",
    title: "সুগন্ধে থাকুক আভিজাত্য",
    subtitle: "মিশক • ঊদ • চন্দন • রোজ",
    highlight: "অ্যালকোহলমুক্ত, দীর্ঘস্থায়ী সুবাস!",
    discount: { prefix: "UP TO", value: "50%", suffix: "OFF", note: "বিশেষ ছাড়!" },
    ctaLabel: "SHOP NOW",
    ctaSub: "আতর দেখুন",
    ctaHref: "/category/attar",
    scene: "attar",
    bgFrom: "#f3e3c3",
    bgTo: "#fdf8ef",
  },
  {
    id: "summer",
    badge: "রোদ-বৃষ্টির সঙ্গী",
    title: "গরমে ঠান্ডা, বৃষ্টিতে নিশ্চিন্ত",
    subtitle: "রিচার্জেবল মিনি ফ্যান • অটো ছাতা",
    highlight: "এক চার্জে ১০ ঘণ্টা পর্যন্ত!",
    discount: { prefix: "UP TO", value: "35%", suffix: "OFF", note: "বিশেষ ছাড়!" },
    ctaLabel: "SHOP NOW",
    ctaSub: "এখনই কিনুন",
    ctaHref: "/category/mini-fan",
    scene: "summer",
    bgFrom: "#c9ece2",
    bgTo: "#eef6fb",
  },
];
