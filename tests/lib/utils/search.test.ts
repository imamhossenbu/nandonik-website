import { describe, expect, it } from "vitest";
import { CATEGORIES as categories } from "@/data/categories";
import { PRODUCTS as products } from "@/data/products";
import { searchProducts } from "@/lib/utils/search";

const names = (q: string) => searchProducts(products, categories, q).map((p) => p.slug);

describe("searchProducts", () => {
  it("matches Bangla text", () => {
    expect(names("মধু")).toHaveLength(4);
    expect(names("আতর")).toContain("taif-rose-attar");
  });

  it("matches Banglish spellings, however they are typed", () => {
    for (const q of ["modhu", "moddhu", "madhu", "modu"]) expect(names(q), q).toHaveLength(4);
    for (const q of ["ator", "attar", "atar"]) expect(names(q), q).toContain("sandal-attar");
    expect(names("chata")).toContain("rainbow-umbrella");
    expect(names("chhata")).toContain("rainbow-umbrella");
    expect(names("khalisha")[0]).toBe("sundarban-khalisha-honey");
    expect(names("shorisha")[0]).toBe("mustard-flower-honey");
    expect(names("lichu")).toEqual(["litchi-flower-honey"]);
  });

  it("matches English", () => {
    expect(names("honey")).toHaveLength(4);
    expect(names("umbrella")).toContain("windproof-large-umbrella");
    expect(names("rose")).toContain("taif-rose-attar");
    expect(names("Mini Fan")).toContain("clip-fan");
  });

  it("needs every word to match and ranks name hits first", () => {
    expect(names("lichu modhu")).toEqual(["litchi-flower-honey"]);
    expect(names("fan")[0]).toMatch(/fan/);
  });

  it("returns nothing for blank or unknown text", () => {
    expect(names("  ")).toEqual([]);
    expect(names("laptop")).toEqual([]);
  });
});
