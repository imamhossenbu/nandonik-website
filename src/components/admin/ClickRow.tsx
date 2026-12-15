"use client";

import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils/cn";

/** Opens `href` from any spot that is not itself a link or a button. Keyboard users have the link inside. */
function useOpen(href: string | undefined) {
  const router = useRouter();
  if (!href) return undefined;
  return (e: React.MouseEvent<HTMLElement>) => {
    if ((e.target as HTMLElement).closest("a, button, input, label, [role=dialog]") || window.getSelection()?.toString()) return;
    if (e.metaKey || e.ctrlKey) window.open(href, "_blank", "noopener");
    else router.push(href);
  };
}

export function ClickRow({ href, as: Tag, className, ...props }: { href?: string; as: "tr" | "li"; className?: string; style?: React.CSSProperties; children: React.ReactNode }) {
  return <Tag onClick={useOpen(href)} className={cn(className, href && "cursor-pointer")} {...props} />;
}
