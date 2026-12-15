import type { ProductForm, VariantForm } from "@/lib/validation/product";
import type { Product, ProductVariant } from "@/types";

/** The options of a product as a grid of colours and sizes. A product with only one of them leaves the other empty. */

export type Axis = "color" | "size";
export interface Color {
  name: string;
  hex: string;
}
export interface Pair {
  color: string;
  size: string;
}
export type Common = Pick<VariantForm, "price" | "compareAtPrice" | "stock">;

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();
const uniq = (list: string[]) => [...new Set(list)].filter(Boolean);

export const blankRow = (common: Common): VariantForm => ({ id: null, color: "", size: "", colorHex: null, seenStock: 0, image: null, ...common });
export const rowName = (r: Pair) => [r.color, r.size].filter(Boolean).join(" / ");
export const sizesOf = (rows: VariantForm[]) => uniq(rows.map((r) => r.size));
export const colorsOf = (rows: VariantForm[]): Color[] => uniq(rows.map((r) => r.color)).map((name) => ({ name, hex: rows.find((r) => r.color === name)!.colorHex ?? "#1f2937" }));

function inOrder(rows: VariantForm[], colors: string[], sizes: string[]) {
  return [...rows].sort((a, b) => colors.indexOf(a.color) - colors.indexOf(b.color) || sizes.indexOf(a.size) - sizes.indexOf(b.size));
}

/** A new row costs what its neighbour with the same size costs, then the same colour; without one, the common price. */
function makeRow(rows: VariantForm[], pair: Pair & { hex?: string | null }, common: Common): VariantForm {
  const twin = rows.find((r) => pair.size && r.size === pair.size) ?? rows.find((r) => pair.color && r.color === pair.color);
  const shade = rows.find((r) => pair.color && r.color === pair.color);
  return {
    ...blankRow(common),
    ...(twin && { price: twin.price || common.price, compareAtPrice: twin.compareAtPrice || (twin.price ? "" : common.compareAtPrice) }),
    color: pair.color, size: pair.size, colorHex: pair.hex ?? shade?.colorHex ?? null, image: shade?.image ?? null,
  };
}

export function addColors(rows: VariantForm[], colors: Color[], common: Common): VariantForm[] {
  let out = rows;
  for (const c of colors) {
    const names = uniq(out.map((r) => r.color));
    if (!c.name.trim() || names.some((n) => same(n, c.name))) continue;
    const sizes = sizesOf(out);
    // The first colour goes onto the sizes that are there, so they keep their stock.
    if (out.length && !names.length) out = out.map((r) => ({ ...r, color: c.name, colorHex: c.hex }));
    else out = inOrder([...out, ...(sizes.length ? sizes : [""]).map((size) => makeRow(out, { color: c.name, size, hex: c.hex }, common))], [...names, c.name], sizes);
  }
  return out;
}

export function addSizes(rows: VariantForm[], sizes: string[], common: Common): VariantForm[] {
  let out = rows;
  for (const size of sizes) {
    const names = sizesOf(out);
    if (!size.trim() || names.some((n) => same(n, size))) continue;
    const colors = uniq(out.map((r) => r.color));
    if (out.length && !names.length) out = out.map((r) => ({ ...r, size }));
    else out = inOrder([...out, ...(colors.length ? colors : [""]).map((color) => makeRow(out, { color, size }, common))], colors, [...names, size]);
  }
  return out;
}

export function removeValue(rows: VariantForm[], axis: Axis, name: string): VariantForm[] {
  const other = axis === "color" ? "size" : "color";
  const last = uniq(rows.map((r) => r[axis])).length === 1;
  if (last && rows.some((r) => r[other])) return rows.map((r) => ({ ...r, [axis]: "", ...(axis === "color" && { colorHex: null, image: null }) }));
  return rows.filter((r) => r[axis] !== name);
}

export function renameValue(rows: VariantForm[], axis: Axis, from: string, to: string): VariantForm[] {
  const name = to.trim();
  if (!name || rows.some((r) => r[axis] !== from && same(r[axis], name))) return rows;
  return rows.map((r) => (r[axis] === from ? { ...r, [axis]: name } : r));
}

export const recolor = (rows: VariantForm[], name: string, colorHex: string) => rows.map((r) => (r.color === name ? { ...r, colorHex } : r));
export const setImage = (rows: VariantForm[], axis: Axis, name: string, image: string | null) => rows.map((r) => (r[axis] === name ? { ...r, image } : r));

export function moveValue(rows: VariantForm[], axis: Axis, name: string): VariantForm[] {
  const order = { color: uniq(rows.map((r) => r.color)), size: sizesOf(rows) };
  const list = order[axis];
  const i = list.indexOf(name);
  if (i > 0) [list[i - 1], list[i]] = [list[i], list[i - 1]];
  return inOrder(rows, order.color, order.size);
}

export function missingPairs(rows: VariantForm[]): Pair[] {
  return colorsOf(rows).flatMap((c) => sizesOf(rows).map((size) => ({ color: c.name, size }))).filter((p) => !rows.some((r) => r.color === p.color && r.size === p.size));
}

export const restorePair = (rows: VariantForm[], pair: Pair, common: Common) => inOrder([...rows, makeRow(rows, pair, common)], uniq(rows.map((r) => r.color)), sizesOf(rows));

/** Boxes left empty change nothing. */
export const fillAll = (rows: VariantForm[], common: Common) =>
  rows.map((r) => ({ ...r, price: common.price.trim() || r.price, compareAtPrice: common.compareAtPrice.trim() || r.compareAtPrice, stock: common.stock.trim() || r.stock }));

export function switchType(rows: VariantForm[], type: "size" | "color" | "both"): VariantForm[] {
  if (type === "both") return rows;
  const out = rows.filter((r, i) => r[type] && rows.findIndex((x) => x[type] === r[type]) === i);
  return out.map((r) => (type === "color" ? { ...r, size: "" } : { ...r, color: "", colorHex: null }));
}

/** A new product with the same options and prices. What must differ is left empty. */
export function copyOf(form: ProductForm): ProductForm {
  return {
    ...form, id: null, newId: null, version: null, name: "", slug: "", images: [], stock: "", seenStock: 0, isFeatured: false, isNew: true, isVisible: true,
    variants: form.variants.map((v) => ({ ...v, id: null, stock: "", seenStock: 0, image: null })),
  };
}

// In the shop -----------------------------------------------------------------

export const colorOf = (p: Product, v: ProductVariant) => (p.variantType === "color" ? v.label : p.variantType === "both" ? v.color : undefined);
export const sizeOf = (p: Product, v: ProductVariant) => (p.variantType === "size" ? v.label : p.variantType === "both" ? v.size : undefined);

/** Every colour of a product once, with the variants that have it. */
export function shopColors(p: Product): { name: string; hex?: string; variants: ProductVariant[] }[] {
  const out = new Map<string, { name: string; hex?: string; variants: ProductVariant[] }>();
  for (const v of p.variants) {
    const name = colorOf(p, v);
    if (!name) continue;
    const c = out.get(name) ?? { name, hex: v.colorHex, variants: [] };
    c.variants.push(v);
    out.set(name, c);
  }
  return [...out.values()];
}

export const shopSizes = (p: Product) => [...new Set(p.variants.flatMap((v) => sizeOf(p, v) ?? []))];
