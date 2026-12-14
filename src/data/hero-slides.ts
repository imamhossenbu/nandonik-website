export interface HeroSlide {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  highlight: string;
  discountText: string;
  ctaLabel: string;
  ctaHref: string;
  image: string;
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
    discountText: "UP TO 50% OFF",
    ctaLabel: "এখনই কিনুন",
    ctaHref: "/shop",
    image: "/banners/hero-1-products.png",
    bgFrom: "#cfe6f2",
    bgTo: "#f8efe0",
  },
  {
    id: "attar",
    badge: "PREMIUM ATTAR COLLECTION",
    title: "সুগন্ধে থাকুক আভিজাত্য",
    subtitle: "মিশক • ঊদ • চন্দন • রোজ",
    highlight: "অ্যালকোহলমুক্ত, দীর্ঘস্থায়ী সুবাস",
    discountText: "UP TO 50% OFF",
    ctaLabel: "আতর দেখুন",
    ctaHref: "/category/attar",
    image: "/products/attar-oud-arabia.jpg",
    bgFrom: "#f6ead3",
    bgTo: "#fdf8ef",
  },
  {
    id: "summer",
    badge: "রোদ-বৃষ্টির সঙ্গী",
    title: "গরমে ঠান্ডা, বৃষ্টিতে নিশ্চিন্ত",
    subtitle: "রিচার্জেবল মিনি ফ্যান • অটো ছাতা",
    highlight: "সারাদেশে ক্যাশ অন ডেলিভারি",
    discountText: "UP TO 35% OFF",
    ctaLabel: "এখনই কিনুন",
    ctaHref: "/category/mini-fan",
    image: "/products/fan-handheld-pink.jpg",
    bgFrom: "#d8f0ea",
    bgTo: "#eef6fb",
  },
];
