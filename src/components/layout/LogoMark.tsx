import { asset } from "@/lib/asset";
import { cn } from "@/lib/utils/cn";

/** Paints a one-colour brand image in the current text colour, so the same file works on light and dark backgrounds. */
function maskStyle(src: string): React.CSSProperties {
  const url = `url(${asset(src)})`;
  return {
    maskImage: url,
    WebkitMaskImage: url,
    maskSize: "contain",
    WebkitMaskSize: "contain",
    maskRepeat: "no-repeat",
    WebkitMaskRepeat: "no-repeat",
    maskPosition: "left center",
    WebkitMaskPosition: "left center",
    backgroundColor: "currentColor",
  };
}

/** The owner's bag-and-star mark (cut from their logo file). Size it with a height class; the width follows. */
export function LogoMark({ className, title = "নান্দনিক লোগো" }: { className?: string; title?: string }) {
  return <span role="img" aria-label={title} className={cn("inline-block aspect-[153/192] shrink-0", className)} style={maskStyle("/brand/mark.png")} />;
}

/** The owner's hand-lettered "নান্দনিক" wordmark (cut from their logo file). */
export function Wordmark({ className }: { className?: string }) {
  return <span role="img" aria-label="নান্দনিক" className={cn("inline-block aspect-[493/160] shrink-0", className)} style={maskStyle("/brand/wordmark-nandonik.png")} />;
}
