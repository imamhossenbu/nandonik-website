/** Owner-supplied banners (2400×1350, text and button are part of the image; bump the suffix when replacing one). */
export interface HeroSlide {
  id: string;
  image: string;
  width: number;
  height: number;
  /** Describes the banner, including its text, for screen readers and search engines. */
  alt: string;
  href: string;
  /** Colours of the banner's left and right edges, filling the sides on screens wider than the banner. */
  edges: [left: string, right: string];
}

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: "attar",
    image: "/hero/banner-attar-v4.webp",
    width: 2400,
    height: 1350,
    alt: "প্রিমিয়াম আতর — খাঁটি ও দীর্ঘস্থায়ী আতর — রাজকীয় সুবাসের অনন্য কালেকশন। এখনই কিনুন",
    href: "/category/attar",
    edges: ["#f7f4ed", "#c7b39a"],
  },
  {
    id: "honey",
    image: "/hero/banner-honey-v4.webp",
    width: 2400,
    height: 1350,
    alt: "100% খাঁটি মধু — খাঁটি ও প্রাকৃতিক মধু, সুন্দরবনের প্রাকৃতিক ও বিশুদ্ধ মধুর সমাহার। এখনই কিনুন",
    href: "/category/honey",
    edges: ["#faf6ea", "#eddabc"],
  },
  {
    id: "umbrella",
    image: "/hero/banner-umbrella-v4.webp",
    width: 2400,
    height: 1350,
    alt: "অল-ওয়েদার ছাতা — রোদ ও বৃষ্টিতে নির্ভরযোগ্য ছাতা — মজবুত, টেকসই ও স্টাইলিশ ফোল্ডিং ডিজাইন। এখনই কিনুন",
    href: "/category/umbrella",
    edges: ["#fcfcfe", "#dee6ed"],
  },
  {
    id: "mini-fan",
    image: "/hero/banner-fan-v4.webp",
    width: 2400,
    height: 1350,
    alt: "রিচার্জেবল মিনি ফ্যান — গরমে স্বস্তির শীতল বাতাস — হাই-স্পিড পোর্টেবল চার্জার ফ্যান। এখনই কিনুন",
    href: "/category/mini-fan",
    edges: ["#f1f5f5", "#e0ece7"],
  },
];
