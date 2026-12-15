import { CATEGORIES } from "@/data/categories";
import { PRODUCTS } from "@/data/products";
import type { ShopData } from "@/lib/shop-data";

/** What the store layout loads from the database, for component tests. */
export const SHOP: ShopData = {
  products: PRODUCTS,
  categories: CATEGORIES,
  settings: {
    phone: "01700000000",
    email: "shop@example.com",
    address: "ঢাকা, বাংলাদেশ",
    whatsapp: "01700000000",
    facebookPage: "nandonik.test",
    deliveryCharge: { inside_dhaka: 60, outside_dhaka: 120 },
  },
};
