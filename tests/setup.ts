import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";

// The catalogue and settings come from the database; tests use the starting data instead.
vi.mock("@/lib/api/catalog", async () => {
  const { SHOP } = await import("./fixtures/shop");
  return { getCatalog: async () => ({ products: SHOP.products, categories: SHOP.categories, changesAt: null }), getSettings: async () => SHOP.settings };
});
vi.mock("@/lib/api/content", async () => {
  const { DEFAULTS } = await import("@/lib/content/defaults");
  return { getContent: async () => DEFAULTS, getHomeReviews: async () => [], getProductReviews: async () => [] };
});
vi.mock("@/lib/shop-data", async () => {
  const { SHOP } = await import("./fixtures/shop");
  return { useShop: () => SHOP, ShopDataProvider: ({ children }: { children: React.ReactNode }) => children };
});

afterEach(() => {
  cleanup();
});

// jsdom has no IntersectionObserver; framer-motion's whileInView needs one.
if (!("IntersectionObserver" in globalThis)) {
  class IO {
    observe() {}
    unobserve() {}
    disconnect() {}
    takeRecords() {
      return [];
    }
  }
  Object.assign(globalThis, { IntersectionObserver: IO });
}

// jsdom does not scroll.
if (typeof Element !== "undefined") Element.prototype.scrollIntoView ??= () => {};
