/** Owner-supplied banners (2400×1350, text and CTA are part of the image). */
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
    image: "/hero/slide-attar.webp",
    width: 2400,
    height: 1350,
    alt: "খাঁটি ও দীর্ঘস্থায়ী আতর — রাজকীয় সুবাসের অনন্য কালেকশন। এখনই কিনুন",
    href: "/category/attar",
  },
  {
    id: "umbrella",
    image: "/hero/slide-umbrella.webp",
    width: 2400,
    height: 1350,
    alt: "রোদ ও বৃষ্টিতে নির্ভরযোগ্য ছাতা — মজবুত, টেকসই ও স্টাইলিশ ফোল্ডিং ডিজাইন। এখনই কিনুন",
    href: "/category/umbrella",
  },
  {
    id: "mini-fan",
    image: "/hero/slide-fan.webp",
    width: 2400,
    height: 1350,
    alt: "গরমে স্বস্তির শীতল বাতাস — হাই-স্পিড পোর্টেবল চার্জার ফ্যান। এখনই কিনুন",
    href: "/category/mini-fan",
  },
];
