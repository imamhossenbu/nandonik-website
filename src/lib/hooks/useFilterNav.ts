"use client";

import { useRouter } from "next/navigation";
import { useEffect, useTransition } from "react";
import { toSearchString, type ProductQuery } from "@/lib/utils/catalog";
import { useUiStore } from "@/store/ui";

/** Navigates to `basePath` with a new query inside a transition, publishing the pending state for the grid. */
export function useFilterNav(basePath: string) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const setShopPending = useUiStore((s) => s.setShopPending);

  useEffect(() => {
    setShopPending(pending);
  }, [pending, setShopPending]);

  return (next: ProductQuery) => {
    startTransition(() => {
      router.push(basePath + toSearchString(next), { scroll: false });
    });
  };
}
