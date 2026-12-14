import Image from "next/image";
import { Sparkle } from "lucide-react";
import type { HeroSlide } from "@/data/hero-slides";

/** Banner-style product composition: glowing arc, sparkles and three products on podiums. */
export function HeroVisual({ visuals, priority }: { visuals: HeroSlide["visuals"]; priority?: boolean }) {
  const [left, centre, right] = visuals;
  return (
    <div className="relative mx-auto aspect-[5/4] w-full max-w-[560px] select-none">
      {/* glowing arc */}
      <div className="absolute top-[4%] left-1/2 aspect-square w-[78%] -translate-x-1/2 rounded-full border-2 border-white/80 shadow-[0_0_40px_6px_rgba(255,236,190,0.55),inset_0_0_30px_rgba(255,255,255,0.6)]" />
      <div className="absolute top-[10%] right-[6%] aspect-[3/4] w-[30%] rounded-t-full border border-white/70 bg-white/25" />

      {/* sparkles */}
      <Sparkle className="text-gold absolute top-[2%] right-[22%] h-7 w-7 fill-current drop-shadow animate-pulse" />
      <Sparkle className="text-gold absolute top-[22%] left-[10%] h-5 w-5 fill-current drop-shadow" />
      <Sparkle className="text-gold absolute top-[40%] left-[3%] h-4 w-4 fill-current" />
      <Sparkle className="text-gold absolute top-[46%] left-[46%] h-5 w-5 fill-current animate-pulse [animation-delay:600ms]" />

      {/* centre: tall block with product */}
      <div className="absolute bottom-[20%] left-[37%] w-[36%]">
        <div className="relative mx-auto aspect-[4/5] w-[88%] overflow-hidden rounded-[1.75rem] border-4 border-white shadow-[0_20px_40px_-18px_rgba(30,58,95,0.55)]">
          <Image src={centre.src} alt={centre.alt} fill priority={priority} sizes="220px" className="object-cover" />
        </div>
        <div className="h-[34%] min-h-12 rounded-md bg-gradient-to-b from-[#d4ecee] to-[#bcdfe3] shadow-[0_14px_30px_-14px_rgba(30,58,95,0.4)]" />
      </div>

      {/* left: round white podium with gold rim */}
      <div className="absolute bottom-[8%] left-[6%] w-[36%]">
        <div className="relative mx-auto aspect-square w-[74%] overflow-hidden rounded-full border-4 border-white shadow-[0_18px_36px_-16px_rgba(30,58,95,0.5)]">
          <Image src={left.src} alt={left.alt} fill priority={priority} sizes="200px" className="object-cover" />
        </div>
        <div className="relative -mt-2">
          <div className="h-5 rounded-[50%] border-b-2 border-gold/70 bg-white shadow-[0_10px_24px_-10px_rgba(30,58,95,0.45)]" />
          <div className="-mt-2.5 h-7 rounded-b-[40%] bg-gradient-to-b from-white to-[#eef1f3]" />
        </div>
      </div>

      {/* right: low block */}
      <div className="absolute right-[4%] bottom-[6%] w-[30%]">
        <div className="relative mx-auto aspect-[3/4] w-[82%] overflow-hidden rounded-3xl border-4 border-white shadow-[0_18px_36px_-16px_rgba(30,58,95,0.5)]">
          <Image src={right.src} alt={right.alt} fill priority={priority} sizes="180px" className="object-cover" />
        </div>
        <div className="h-9 rounded-md bg-gradient-to-b from-[#dceff0] to-[#c4e3e6] shadow-[0_12px_26px_-12px_rgba(30,58,95,0.4)]" />
      </div>

      {/* shopping bags */}
      <div className="absolute bottom-[8%] left-0 hidden h-[16%] w-[8%] rounded-sm bg-gradient-to-b from-[#cfe6ee] to-[#b5d6e2] sm:block">
        <div className="absolute -top-[40%] left-1/2 h-[45%] w-[60%] -translate-x-1/2 rounded-t-full border-2 border-[#9cc4d3] border-b-0" />
      </div>
      <div className="absolute right-0 bottom-[10%] hidden h-[14%] w-[7%] rounded-sm bg-gradient-to-b from-[#f1dcc2] to-[#e4c7a2] sm:block">
        <div className="absolute -top-[40%] left-1/2 h-[45%] w-[60%] -translate-x-1/2 rounded-t-full border-2 border-[#d2b089] border-b-0" />
      </div>
    </div>
  );
}
