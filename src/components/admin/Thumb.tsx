import Image from "next/image";
import { NO_IMAGE } from "@/lib/api/rows";
import { cn } from "@/lib/utils/cn";

export function Thumb({ src, className }: { src: string; className?: string }) {
  return <span className={cn("bg-surface relative block h-11 w-11 shrink-0 overflow-hidden rounded-lg", className)}><Image src={src || NO_IMAGE} alt="" fill sizes="96px" className="object-cover" /></span>;
}
