import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), prefetch: vi.fn() }) }));
import { AddToCartActions } from "@/components/product/AddToCartActions";
import { filterAndSortProducts, getFacets } from "@/lib/utils/catalog";
import { useCartStore } from "@/store/cart";
import type { Product } from "@/types";

const v = (id: string, color: string, size: string, stock: number, price = 500) => ({ id, productId: "j", label: `${color} / ${size}`, color, size, colorHex: color === "কালো" ? "#111111" : "#ffffff", price, stock });
const shirt: Product = {
  id: "j", name: "জামা", slug: "jama", categoryId: "c", description: "", images: ["/a.jpg"], basePrice: 500, variantType: "both", stock: 0, isFeatured: false, isNew: false, createdAt: "2026-01-01",
  variants: [v("bs", "কালো", "S", 0), v("bm", "কালো", "M", 3), v("ws", "সাদা", "S", 2), v("wl", "সাদা", "L", 4, 600)],
};
const radio = (name: RegExp) => screen.getByRole("radio", { name });

describe("a product with colours and sizes", () => {
  beforeEach(() => useCartStore.setState({ items: [] }));

  it("shows each colour once, and for the chosen colour which sizes can be bought", () => {
    render(<AddToCartActions product={shirt} />);
    expect(screen.getAllByRole("radio")).toHaveLength(5);
    expect(radio(/কালো/)).toBeChecked();
    expect(radio(/^M/)).toBeChecked();
    expect(radio(/^S/)).toBeDisabled();
    expect(radio(/^L/)).toBeDisabled();
  });
  it("moves to a size that exists when the colour changes, and puts the pair in the cart", () => {
    render(<AddToCartActions product={shirt} />);
    fireEvent.click(radio(/সাদা/));
    expect(radio(/^S/)).toBeChecked();
    fireEvent.click(radio(/^L/));
    expect(screen.getByTestId("product-price")).toHaveTextContent("৳600");
    fireEvent.click(screen.getByRole("button", { name: /কার্টে যোগ করুন/ }));
    expect(useCartStore.getState().items).toMatchObject([{ variantId: "wl", variantLabel: "সাদা / L", price: 600 }]);
  });
});

describe("shop filters", () => {
  const cats = [{ id: "c", name: "জামা", slug: "jama", image: "" }];
  it("counts colours and sizes apart, sizes from small to large", () => {
    const f = getFacets([shirt], cats);
    expect(f.colors).toEqual([{ label: "কালো", colorHex: "#111111", count: 1 }, { label: "সাদা", colorHex: "#ffffff", count: 1 }]);
    expect(f.sizes.map((s) => s.label)).toEqual(["S", "M", "L"]);
    expect(f.sizeCategories).toEqual(["জামা"]);
    expect(f.colorCategories).toEqual(["জামা"]);
  });
  it("finds a product only when the chosen colour exists in the chosen size", () => {
    const find = (...options: string[]) => filterAndSortProducts([shirt], cats, { options }).length;
    expect(find("কালো")).toBe(1);
    expect(find("কালো", "M")).toBe(1);
    expect(find("কালো", "L")).toBe(0);
    expect(find("লাল")).toBe(0);
  });
});
