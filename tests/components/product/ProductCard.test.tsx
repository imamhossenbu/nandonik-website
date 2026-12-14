import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { ProductCard } from "@/components/product/ProductCard";
import { useCartStore } from "@/store/cart";
import { useWishlistStore } from "@/store/wishlist";
import type { Product } from "@/types";

const base: Product = {
  id: "p1", name: "উইন্ডপ্রুফ বড় ছাতা", slug: "windproof", categoryId: "c", description: "",
  images: ["/products/umbrella-windproof.jpg"], basePrice: 750, compareAtPrice: 1500,
  variantType: null, variants: [], stock: 4, isFeatured: false, isNew: false, createdAt: "2026-01-01",
};

describe("ProductCard", () => {
  beforeEach(() => {
    useCartStore.setState({ items: [] });
    useWishlistStore.setState({ ids: [] });
  });

  it("shows name, price, compare price and discount badge", () => {
    render(<ProductCard product={base} />);
    expect(screen.getByText("উইন্ডপ্রুফ বড় ছাতা")).toBeInTheDocument();
    expect(screen.getByText("৳750")).toBeInTheDocument();
    expect(screen.getByText("৳1,500")).toBeInTheDocument();
    expect(screen.getByText("-50%")).toBeInTheDocument();
  });

  it("links to the product page", () => {
    render(<ProductCard product={base} />);
    expect(screen.getAllByRole("link")[0]).toHaveAttribute("href", "/product/windproof");
  });

  it("shows out of stock and disables quick add", () => {
    render(<ProductCard product={{ ...base, stock: 0 }} />);
    expect(screen.getByText("স্টক শেষ")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /কার্টে যোগ করুন/ })).not.toBeInTheDocument();
  });

  it("quick-adds a variantless product to the cart", () => {
    render(<ProductCard product={base} />);
    fireEvent.click(screen.getByRole("button", { name: /কার্টে যোগ করুন/ }));
    expect(useCartStore.getState().items).toMatchObject([{ productId: "p1", variantId: null, qty: 1 }]);
  });

  it("sends products with variants to the details page instead of quick add", () => {
    const withVariants: Product = { ...base, variantType: "size", variants: [{ id: "v", productId: "p1", label: "3ml", price: 300, stock: 2 }] };
    render(<ProductCard product={withVariants} />);
    expect(screen.queryByRole("button", { name: /কার্টে যোগ করুন/ })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: /অপশন বাছুন/ })).toHaveAttribute("href", "/product/windproof");
  });

  it("toggles wishlist", () => {
    render(<ProductCard product={base} />);
    fireEvent.click(screen.getByRole("button", { name: /উইশলিস্ট/ }));
    expect(useWishlistStore.getState().ids).toEqual(["p1"]);
  });

  it("shows savings and the category name", () => {
    render(<ProductCard product={{ ...base, categoryId: "cat-umbrella" }} />);
    expect(screen.getByText("৳750 সাশ্রয়")).toBeInTheDocument();
    expect(screen.getByText("ছাতা")).toBeInTheDocument();
  });

  it("warns when stock is low", () => {
    render(<ProductCard product={{ ...base, stock: 3 }} />);
    expect(screen.getByText("মাত্র 3টি বাকি")).toBeInTheDocument();
  });

  it("shows low stock as an image badge, not squeezed next to the savings", () => {
    render(<ProductCard product={{ ...base, stock: 3 }} />);
    const badge = screen.getByText("মাত্র 3টি বাকি");
    expect(badge.closest("[data-card-badges]")).not.toBeNull();
    expect(screen.getByText("৳750 সাশ্রয়").parentElement).not.toContainElement(badge);
  });

  it("shows colour swatches for colour variants and a size count for sizes", () => {
    const colours: Product = {
      ...base, variantType: "color",
      variants: [
        { id: "a", productId: "p1", label: "কালো", colorHex: "#111111", price: 750, stock: 2 },
        { id: "b", productId: "p1", label: "লাল", colorHex: "#ff0000", price: 750, stock: 2 },
      ],
    };
    const { unmount } = render(<ProductCard product={colours} />);
    expect(screen.getByLabelText("রং: কালো, লাল")).toBeInTheDocument();
    unmount();
    const sizes: Product = {
      ...base, variantType: "size",
      variants: [
        { id: "a", productId: "p1", label: "3ml", price: 300, stock: 2 },
        { id: "b", productId: "p1", label: "6ml", price: 550, stock: 2 },
        { id: "c", productId: "p1", label: "12ml", price: 900, stock: 2 },
      ],
    };
    render(<ProductCard product={sizes} />);
    expect(screen.getByText("3টি সাইজ")).toBeInTheDocument();
  });

  it("shows the second photo on hover when there is one", () => {
    render(<ProductCard product={{ ...base, images: ["/products/umbrella-windproof.jpg", "/products/umbrella-windproof-2.jpg"] }} />);
    expect([...document.querySelectorAll("img")].some((i) => i.getAttribute("src")?.includes("umbrella-windproof-2"))).toBe(true);
  });
});
