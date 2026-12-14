/** Owner-supplied banners (2400×1350; bump the file suffix when replacing one so caches refresh, text and CTA are part of the image). */
export interface HeroSlide {
  id: string;
  image: string;
  width: number;
  height: number;
  /** Describes the banner, including its text, for screen readers and search engines. */
  alt: string;
  href: string;
}

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: "attar",
    image: "/hero/slide-attar-v2.webp",
    width: 2400,
    height: 1350,
    alt: "খাঁটি ও দীর্ঘস্থায়ী আতর — রাজকীয় সুবাসের অনন্য কালেকশন। এখনই কিনুন",
    href: "/category/attar",
  },
  {
    id: "honey",
    image: "/hero/slide-honey-v2.webp",
    width: 2400,
    height: 1350,
    alt: "খাঁটি ও প্রাকৃতিক মধু — সুন্দরবনের প্রাকৃতিক ও বিশুদ্ধ মধুর সমাহার। এখনই কিনুন",
    href: "/category/honey",
  },
  {
    id: "umbrella",
    image: "/hero/slide-umbrella-v2.webp",
    width: 2400,
    height: 1350,
    alt: "রোদ ও বৃষ্টিতে নির্ভরযোগ্য ছাতা — মজবুত, টেকসই ও স্টাইলিশ ফোল্ডিং ডিজাইন। এখনই কিনুন",
    href: "/category/umbrella",
  },
  {
    id: "mini-fan",
    image: "/hero/slide-fan-v2.webp",
    width: 2400,
    height: 1350,
    alt: "গরমে স্বস্তির শীতল বাতাস — হাই-স্পিড পোর্টেবল চার্জার ফ্যান। এখনই কিনুন",
    href: "/category/mini-fan",
  },
];
