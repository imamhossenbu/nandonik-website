"use client";

import { createContext, use } from "react";
import type { SiteContent } from "@/lib/content/defaults";
import type { Category, Product, StoreSettings } from "@/types";

export interface ShopData {
  products: Product[];
  categories: Category[];
  settings: StoreSettings;
  /** Texts of the top line and the footer. */
  site: SiteContent["site"];
}

const ShopContext = createContext<ShopData | null>(null);

/** Gives client components the catalogue and shop settings loaded by the store layout. */
export function ShopDataProvider({ value, children }: { value: ShopData; children: React.ReactNode }) {
  return <ShopContext value={value}>{children}</ShopContext>;
}

export function useShop(): ShopData {
  const data = use(ShopContext);
  if (!data) throw new Error("useShop needs ShopDataProvider above it");
  return data;
}
