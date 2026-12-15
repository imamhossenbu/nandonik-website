import { describe, expect, it } from "vitest";
import { addColors, addSizes, blankRow, colorsOf, copyOf, fillAll, missingPairs, moveValue, removeValue, renameValue, restorePair, setImage, sizesOf, switchType } from "@/lib/utils/variants";
import type { VariantForm } from "@/lib/validation/product";

const start = blankRow({ price: "550", compareAtPrice: "700", stock: "20" });
const black = { name: "কালো", hex: "#111827" };
const white = { name: "সাদা", hex: "#ffffff" };
const names = (rows: VariantForm[]) => rows.map((r) => [r.color, r.size].filter(Boolean).join("/"));
const grid = () => addSizes(addColors([], [black, white], start), ["S", "M"], start);

describe("option grid", () => {
  it("makes every pair of colour and size, in order, with the common price and stock", () => {
    expect(names(grid())).toEqual(["কালো/S", "কালো/M", "সাদা/S", "সাদা/M"]);
    expect(grid()[3]).toMatchObject({ colorHex: "#ffffff", price: "550", compareAtPrice: "700", stock: "20", id: null, seenStock: 0 });
    expect(names(addColors(addSizes([], ["S", "M"], start), [black, white], start))).toEqual(names(grid()));
  });
  it("keeps what exists when a second kind of option is added to a product", () => {
    const old = [{ ...start, id: "v1", color: "কালো", colorHex: "#111827", price: "900", stock: "3", seenStock: 3, image: "/b.jpg" }];
    const rows = addSizes(old, ["S", "M"], start);
    expect(rows[0]).toMatchObject({ id: "v1", size: "S", stock: "3", seenStock: 3 });
    expect(rows[1]).toMatchObject({ id: null, color: "কালো", size: "M", price: "900", image: "/b.jpg", colorHex: "#111827", seenStock: 0, stock: "20" });
  });
  it("copies the price of the same size to a new colour", () => {
    const rows = grid().map((r) => (r.size === "M" ? { ...r, price: "600" } : r));
    expect(addColors(rows, [{ name: "লাল", hex: "#dc2626" }], start).filter((r) => r.color === "লাল").map((r) => r.price)).toEqual(["550", "600"]);
  });
  it("ignores values that are already there, in any case", () => {
    expect(addSizes(grid(), ["s", "M"], start)).toHaveLength(4);
  });
  it("removes a value with its pairs, but the last colour leaves the sizes", () => {
    const one = removeValue(grid(), "color", "সাদা");
    expect(names(one)).toEqual(["কালো/S", "কালো/M"]);
    expect(names(removeValue(one, "color", "কালো"))).toEqual(["S", "M"]);
    expect(removeValue(removeValue(one, "color", "কালো"), "size", "S").map((r) => r.size)).toEqual(["M"]);
    expect(removeValue(addSizes([], ["S"], start), "size", "S")).toEqual([]);
  });
  it("renames without losing the row, and refuses a name in use", () => {
    expect(names(renameValue(grid(), "color", "সাদা", "ক্রিম"))).toContain("ক্রিম/S");
    expect(renameValue(grid(), "color", "সাদা", "কালো")).toEqual(grid());
    expect(renameValue(grid(), "size", "S", " ")).toEqual(grid());
  });
  it("moves a value one place earlier", () => {
    expect(names(moveValue(grid(), "size", "M"))).toEqual(["কালো/M", "কালো/S", "সাদা/M", "সাদা/S"]);
    expect(names(moveValue(grid(), "color", "সাদা"))[0]).toBe("সাদা/S");
  });
  it("knows which pairs were taken out, and puts one back in its place", () => {
    const rows = grid().filter((r) => !(r.color === "কালো" && r.size === "M"));
    expect(missingPairs(rows)).toEqual([{ color: "কালো", size: "M" }]);
    expect(names(restorePair(rows, { color: "কালো", size: "M" }, start))).toEqual(names(grid()));
  });
  it("puts only the filled boxes on every row", () => {
    const rows = fillAll(grid(), { price: "800", compareAtPrice: "", stock: "" });
    expect(rows.every((r) => r.price === "800" && r.compareAtPrice === "700" && r.stock === "20")).toBe(true);
  });
  it("keeps the first row of each colour when sizes are switched off", () => {
    expect(names(switchType(grid(), "color"))).toEqual(["কালো", "সাদা"]);
    expect(names(switchType(grid(), "size"))).toEqual(["S", "M"]);
    expect(switchType(addSizes([], ["S"], start), "color")).toEqual([]);
  });
  it("gives one picture to every size of a colour", () => {
    expect(setImage(grid(), "color", "কালো", "/x.jpg").map((r) => r.image)).toEqual(["/x.jpg", "/x.jpg", null, null]);
  });
  it("lists colours and sizes once", () => {
    expect(colorsOf(grid())).toEqual([black, white]);
    expect(sizesOf(grid())).toEqual(["S", "M"]);
  });
});

describe("copy of a product", () => {
  it("keeps options and prices, and leaves name, pictures, link and stock to fill in", () => {
    const form = { id: "p", newId: null, version: "v", name: "জামা", slug: "jama", categoryId: "c", description: "সুতি", images: ["/a.jpg"], variantType: "both" as const, basePrice: "550", compareAtPrice: "", stock: "", seenStock: 4, lowAt: "5", isFeatured: true, isNew: false, isVisible: false, variants: setImage(grid(), "color", "কালো", "/a.jpg").map((r, i) => ({ ...r, id: `v${i}`, seenStock: 9 })) };
    const c = copyOf(form);
    expect(c).toMatchObject({ id: null, version: null, name: "", slug: "", images: [], stock: "", seenStock: 0, description: "সুতি", categoryId: "c", variantType: "both", isVisible: true, isFeatured: false });
    expect(c.variants).toHaveLength(4);
    expect(c.variants[0]).toMatchObject({ id: null, color: "কালো", size: "S", price: "550", stock: "", seenStock: 0, image: null });
  });
});
