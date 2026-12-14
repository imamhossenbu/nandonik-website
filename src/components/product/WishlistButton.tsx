"use client";

import { Heart } from "lucide-react";
import toast from "react-hot-toast";
import { useHydrated } from "@/lib/hooks/useHydrated";
import { cn } from "@/lib/utils/cn";
import { useWishlistStore } from "@/store/wishlist";

export function WishlistButton({ productId, className }: { productId: string; className?: string }) {
  const hydrated = useHydrated();
  const active = useWishlistStore((s) => s.ids.includes(productId));
  const toggle = useWishlistStore((s) => s.toggle);
  const on = hydrated && active;

  return (
    <button
      type="button"
      aria-label={on ? "উইশলিস্ট থেকে সরান" : "উইশলিস্টে যোগ করুন"}
      aria-pressed={on}
      onClick={(e) => {
        e.preventDefault();
        const added = toggle(productId);
        toast.success(added ? "উইশলিস্টে যোগ হয়েছে" : "উইশলিস্ট থেকে সরানো হয়েছে");
      }}
      className={cn(
        "grid h-9 w-9 place-items-center rounded-full bg-white/90 shadow-sm ring-1 ring-navy/5 backdrop-blur transition hover:scale-110",
        className,
      )}
    >
      <Heart className={cn("h-4.5 w-4.5", on ? "fill-rose-500 text-rose-500" : "text-navy")} />
    </button>
  );
}
