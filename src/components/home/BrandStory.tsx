import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

const PROMISES = [
  { value: "64 জেলায়", text: "সারা দেশে হোম ডেলিভারি" },
  { value: "7 দিন", text: "সমস্যা হলে সহজ রিটার্ন" },
  { value: "100%", text: "আসল, যাচাই করা পণ্য" },
];

/** Editorial "who we are" block: layered photos beside a short story and three promises. */
export function BrandStory() {
  return (
    <section className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
      <div className="relative mx-auto aspect-[5/4] w-full max-w-xl">
        <div className="absolute top-0 left-0 h-[82%] w-[68%] overflow-hidden rounded-2xl">
          <Image src="/stock/story-parcel.webp" alt="ব্রাউন পেপারে যত্ন করে মোড়ানো পার্সেল" fill sizes="(min-width: 1024px) 30vw, 70vw" className="object-cover" />
        </div>
        <div className="absolute right-0 bottom-0 h-[62%] w-[52%] overflow-hidden rounded-2xl ring-8 ring-white">
          <Image src="/stock/story-parcel-2.webp" alt="সুতলি দিয়ে বাঁধা উপহারের প্যাকেট" fill sizes="(min-width: 1024px) 24vw, 55vw" className="object-cover" />
        </div>
      </div>
      <div>
        <p className="font-latin text-gold text-sm font-semibold tracking-widest">OUR STORY</p>
        <h2 className="text-ink mt-2 text-[28px] leading-tight font-semibold tracking-tight sm:text-[40px]">
          দরকারি জিনিস, <br className="hidden sm:block" />
          সুন্দর করে
        </h2>
        <p className="text-muted mt-4 max-w-lg text-[17px] leading-relaxed">
          &ldquo;নান্দনিক&rdquo; মানে সুন্দর। আমরা অল্প কিছু পণ্য বেছে রাখি — আতর, মধু, ছাতা, মিনি ফ্যান — যেগুলো প্রতিদিন কাজে লাগে।
          প্রতিটি পণ্য আমরা নিজেরা যাচাই করি, যত্ন করে প্যাক করি, আর আপনি হাতে পেয়ে তারপর টাকা দেন।
        </p>
        <ul aria-label="আমাদের প্রতিশ্রুতি" className="border-hairline mt-8 grid grid-cols-3 gap-4 border-t pt-6">
          {PROMISES.map((p) => (
            <li key={p.value}>
              <p className="text-ink text-2xl font-semibold tracking-tight sm:text-3xl">{p.value}</p>
              <p className="text-muted mt-1 text-sm">{p.text}</p>
            </li>
          ))}
        </ul>
        <Link href="/about" className="text-cta mt-8 inline-flex items-center gap-1.5 text-[17px] font-medium hover:gap-2.5 hover:underline">
          আমাদের সম্পর্কে আরও জানুন <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </section>
  );
}
