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
    expect(screen.getByText("50% ছাড়")).toBeInTheDocument();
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
    expect(screen.getByRole("link", { name: /বিস্তারিত দেখুন/ })).toBeInTheDocument();
  });

  it("toggles wishlist", () => {
    render(<ProductCard product={base} />);
    fireEvent.click(screen.getByRole("button", { name: /উইশলিস্ট/ }));
    expect(useWishlistStore.getState().ids).toEqual(["p1"]);
  });
});
